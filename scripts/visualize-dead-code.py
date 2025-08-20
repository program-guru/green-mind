#!/usr/bin/env python3
"""
Dead Code Statistics Visualizer

Creates visual reports and charts from dead code analysis results.
Requires matplotlib and seaborn for visualization.

Usage: python3 visualize-dead-code.py --reports-dir reports/
"""

import json
import argparse
from pathlib import Path
from datetime import datetime
import sys

try:
    import matplotlib.pyplot as plt
    import matplotlib.dates as mdates
    from collections import defaultdict
    VISUALIZATION_AVAILABLE = True
except ImportError:
    VISUALIZATION_AVAILABLE = False
    print("Warning: matplotlib not available. Install with: pip install matplotlib")


class DeadCodeVisualizer:
    def __init__(self, reports_dir: str):
        self.reports_dir = Path(reports_dir)
        self.comprehensive_reports = []
        self.load_reports()

    def load_reports(self):
        """Load all comprehensive reports from the directory."""
        pattern = "comprehensive_dead_code_report_*.json"
        for report_file in self.reports_dir.glob(pattern):
            try:
                with open(report_file, 'r') as f:
                    data = json.load(f)
                    # Add timestamp from filename if not in metadata
                    if 'analysis_timestamp' not in data.get('metadata', {}):
                        timestamp_str = report_file.stem.split('_')[-2] + '_' + report_file.stem.split('_')[-1]
                        try:
                            timestamp = datetime.strptime(timestamp_str, "%Y%m%d_%H%M%S")
                            data['metadata']['analysis_timestamp'] = timestamp.isoformat()
                        except:
                            data['metadata']['analysis_timestamp'] = datetime.now().isoformat()
                    
                    self.comprehensive_reports.append(data)
            except Exception as e:
                print(f"Error loading {report_file}: {e}")

        # Sort by timestamp
        self.comprehensive_reports.sort(key=lambda x: x['metadata']['analysis_timestamp'])

    def create_summary_chart(self, output_file: str = None):
        """Create a summary chart showing dead code statistics."""
        if not VISUALIZATION_AVAILABLE:
            print("Cannot create charts without matplotlib. Generating text summary instead.")
            self.create_text_summary()
            return

        if not self.comprehensive_reports:
            print("No comprehensive reports found.")
            return

        # Use the latest report
        latest_report = self.comprehensive_reports[-1]
        
        fig, ((ax1, ax2), (ax3, ax4)) = plt.subplots(2, 2, figsize=(15, 10))
        fig.suptitle('Dead Code Analysis Summary', fontsize=16, fontweight='bold')

        # Summary statistics pie chart
        summary = latest_report['summary']
        labels = ['High Priority', 'Medium Priority', 'Low Priority']
        sizes = [summary['high_priority_issues'], summary['medium_priority_issues'], summary['low_priority_issues']]
        colors = ['#ff6b6b', '#feca57', '#48dbfb']
        
        ax1.pie(sizes, labels=labels, colors=colors, autopct='%1.1f%%', startangle=90)
        ax1.set_title('Issues by Priority')

        # Service breakdown
        service_data = defaultdict(int)
        for analyzer, data in latest_report['detailed_findings'].items():
            if 'summary' in data:
                if analyzer == 'java':
                    service_data['Java Services'] += data['summary'].get('unused_classes', 0)
                elif analyzer == 'frontend':
                    service_data['Frontend'] += data['summary'].get('unused_components', 0)
                elif analyzer == 'python':
                    service_data['Python Services'] += data['summary'].get('unused_functions', 0)

        if service_data:
            ax2.bar(service_data.keys(), service_data.values(), color=['#74b9ff', '#fd79a8', '#fdcb6e'])
            ax2.set_title('Dead Code by Service')
            ax2.set_ylabel('Number of Issues')
            plt.setp(ax2.get_xticklabels(), rotation=45, ha='right')

        # Java-specific breakdown
        java_data = latest_report['detailed_findings'].get('java', {})
        if java_data:
            java_categories = ['Classes', 'Methods', 'Endpoints']
            java_counts = [
                java_data.get('summary', {}).get('unused_classes', 0),
                java_data.get('summary', {}).get('classes_with_unused_methods', 0),
                java_data.get('summary', {}).get('unused_endpoints', 0)
            ]
            ax3.bar(java_categories, java_counts, color='#74b9ff')
            ax3.set_title('Java Dead Code Breakdown')
            ax3.set_ylabel('Count')

        # Frontend-specific breakdown
        frontend_data = latest_report['detailed_findings'].get('frontend', {})
        if frontend_data:
            frontend_categories = ['Components', 'Hooks', 'Types', 'Functions', 'Files']
            frontend_counts = [
                frontend_data.get('summary', {}).get('unused_components', 0),
                frontend_data.get('summary', {}).get('unused_hooks', 0),
                frontend_data.get('summary', {}).get('unused_types_interfaces', 0),
                frontend_data.get('summary', {}).get('unused_functions', 0),
                frontend_data.get('summary', {}).get('dead_files', 0)
            ]
            ax4.bar(frontend_categories, frontend_counts, color='#fd79a8')
            ax4.set_title('Frontend Dead Code Breakdown')
            ax4.set_ylabel('Count')
            plt.setp(ax4.get_xticklabels(), rotation=45, ha='right')

        plt.tight_layout()
        
        if output_file:
            plt.savefig(output_file, dpi=300, bbox_inches='tight')
            print(f"Chart saved to {output_file}")
        else:
            plt.show()

    def create_trend_analysis(self, output_file: str = None):
        """Create trend analysis if multiple reports are available."""
        if not VISUALIZATION_AVAILABLE:
            print("Cannot create trend analysis without matplotlib.")
            return

        if len(self.comprehensive_reports) < 2:
            print("Need at least 2 reports for trend analysis.")
            return

        timestamps = []
        total_issues = []
        high_priority = []
        
        for report in self.comprehensive_reports:
            timestamps.append(datetime.fromisoformat(report['metadata']['analysis_timestamp']))
            total_issues.append(report['summary']['total_issues'])
            high_priority.append(report['summary']['high_priority_issues'])

        fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(12, 8))
        fig.suptitle('Dead Code Trends Over Time', fontsize=16, fontweight='bold')

        # Total issues trend
        ax1.plot(timestamps, total_issues, marker='o', linewidth=2, markersize=6, color='#74b9ff')
        ax1.set_title('Total Dead Code Issues')
        ax1.set_ylabel('Number of Issues')
        ax1.grid(True, alpha=0.3)

        # High priority issues trend
        ax2.plot(timestamps, high_priority, marker='s', linewidth=2, markersize=6, color='#ff6b6b')
        ax2.set_title('High Priority Dead Code Issues')
        ax2.set_ylabel('Number of Issues')
        ax2.set_xlabel('Date')
        ax2.grid(True, alpha=0.3)

        # Format x-axis
        for ax in [ax1, ax2]:
            ax.xaxis.set_major_formatter(mdates.DateFormatter('%Y-%m-%d'))
            ax.xaxis.set_major_locator(mdates.DayLocator(interval=1))
            plt.setp(ax.get_xticklabels(), rotation=45, ha='right')

        plt.tight_layout()
        
        if output_file:
            plt.savefig(output_file, dpi=300, bbox_inches='tight')
            print(f"Trend analysis saved to {output_file}")
        else:
            plt.show()

    def create_text_summary(self):
        """Create a text-based summary report."""
        if not self.comprehensive_reports:
            print("No reports found to summarize.")
            return

        latest_report = self.comprehensive_reports[-1]
        summary = latest_report['summary']
        
        print("\n" + "="*60)
        print("DEAD CODE ANALYSIS SUMMARY")
        print("="*60)
        print(f"Analysis Date: {latest_report['metadata']['analysis_timestamp']}")
        print(f"Total Issues: {summary['total_issues']}")
        print(f"High Priority: {summary['high_priority_issues']}")
        print(f"Medium Priority: {summary['medium_priority_issues']}")
        print(f"Low Priority: {summary['low_priority_issues']}")

        # Service breakdown
        print(f"\nSERVICE BREAKDOWN:")
        for analyzer, data in latest_report['detailed_findings'].items():
            print(f"\n{analyzer.upper()} SERVICE:")
            if 'summary' in data:
                for key, value in data['summary'].items():
                    if isinstance(value, int) and value > 0:
                        print(f"  • {key.replace('_', ' ').title()}: {value}")

        # Recommendations
        if 'recommendations' in latest_report:
            print(f"\nTOP RECOMMENDATIONS:")
            for i, rec in enumerate(latest_report['recommendations'][:5], 1):
                print(f"{i}. {rec['action']} ({rec['priority']} Priority)")

    def generate_dashboard_data(self, output_file: str = None):
        """Generate JSON data for web dashboards."""
        if not self.comprehensive_reports:
            return None

        dashboard_data = {
            "last_updated": datetime.now().isoformat(),
            "latest_analysis": self.comprehensive_reports[-1],
            "trend_data": [],
            "summary_stats": {
                "total_reports": len(self.comprehensive_reports),
                "average_issues": 0,
                "trend_direction": "stable"
            }
        }

        # Calculate trend data
        if len(self.comprehensive_reports) >= 2:
            recent_issues = [r['summary']['total_issues'] for r in self.comprehensive_reports[-5:]]
            dashboard_data["summary_stats"]["average_issues"] = sum(recent_issues) // len(recent_issues)
            
            if len(recent_issues) >= 2:
                if recent_issues[-1] > recent_issues[-2]:
                    dashboard_data["summary_stats"]["trend_direction"] = "increasing"
                elif recent_issues[-1] < recent_issues[-2]:
                    dashboard_data["summary_stats"]["trend_direction"] = "decreasing"

        for report in self.comprehensive_reports:
            dashboard_data["trend_data"].append({
                "timestamp": report['metadata']['analysis_timestamp'],
                "total_issues": report['summary']['total_issues'],
                "high_priority": report['summary']['high_priority_issues']
            })

        if output_file:
            with open(output_file, 'w') as f:
                json.dump(dashboard_data, f, indent=2)
            print(f"Dashboard data saved to {output_file}")

        return dashboard_data


def main():
    parser = argparse.ArgumentParser(description='Visualize dead code analysis results')
    parser.add_argument('--reports-dir', default='reports', help='Directory containing analysis reports')
    parser.add_argument('--output-chart', help='Output file for summary chart (PNG)')
    parser.add_argument('--output-trend', help='Output file for trend analysis (PNG)')
    parser.add_argument('--output-dashboard', help='Output file for dashboard data (JSON)')
    parser.add_argument('--text-only', action='store_true', help='Generate text summary only')
    
    args = parser.parse_args()
    
    visualizer = DeadCodeVisualizer(args.reports_dir)
    
    if args.text_only or not VISUALIZATION_AVAILABLE:
        visualizer.create_text_summary()
    else:
        if args.output_chart:
            visualizer.create_summary_chart(args.output_chart)
        else:
            visualizer.create_summary_chart()
        
        if args.output_trend:
            visualizer.create_trend_analysis(args.output_trend)
        
        if not args.output_chart and not args.output_trend:
            visualizer.create_text_summary()
    
    if args.output_dashboard:
        visualizer.generate_dashboard_data(args.output_dashboard)


if __name__ == "__main__":
    main()
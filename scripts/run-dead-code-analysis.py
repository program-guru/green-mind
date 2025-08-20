#!/usr/bin/env python3
"""
Comprehensive Dead Code Detection Tool for Green Mind Project

This script orchestrates all the specialized analyzers to provide
a complete view of unused code across the entire project.

Usage: python3 run-dead-code-analysis.py [--output-dir reports/]
"""

import os
import sys
import json
import subprocess
from pathlib import Path
from datetime import datetime
import argparse


class ComprehensiveAnalyzer:
    def __init__(self, project_root: str, output_dir: str = "reports"):
        self.project_root = Path(project_root)
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(exist_ok=True)
        self.timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        
    def run_general_analysis(self):
        """Run the general dead code detector."""
        print("Running general dead code analysis...")
        script_path = self.project_root / "scripts" / "dead-code-detector.py"
        output_file = self.output_dir / f"general_analysis_{self.timestamp}.json"
        
        try:
            cmd = [sys.executable, str(script_path), "--output", str(output_file), "--project-root", str(self.project_root)]
            result = subprocess.run(cmd, capture_output=True, text=True)
            
            if result.returncode == 0:
                print(f"✓ General analysis completed: {output_file}")
                return output_file
            else:
                print(f"✗ General analysis failed: {result.stderr}")
                return None
                
        except Exception as e:
            print(f"✗ Error running general analysis: {e}")
            return None

    def run_java_analysis(self):
        """Run the Java Spring Boot analyzer."""
        print("Running Java Spring Boot analysis...")
        script_path = self.project_root / "scripts" / "java-dead-code-analyzer.py"
        output_file = self.output_dir / f"java_analysis_{self.timestamp}.json"
        
        try:
            # Modify the script to accept output file parameter
            cmd = [sys.executable, str(script_path)]
            result = subprocess.run(cmd, capture_output=True, text=True, cwd=str(self.project_root))
            
            if result.returncode == 0:
                # The script outputs to a fixed location, move it
                default_output = self.project_root / "scripts" / "java-analysis-report.json"
                if default_output.exists():
                    default_output.rename(output_file)
                    print(f"✓ Java analysis completed: {output_file}")
                    return output_file
                else:
                    print(f"✗ Java analysis output not found")
                    return None
            else:
                print(f"✗ Java analysis failed: {result.stderr}")
                return None
                
        except Exception as e:
            print(f"✗ Error running Java analysis: {e}")
            return None

    def run_frontend_analysis(self):
        """Run the Frontend TypeScript/React analyzer."""
        print("Running Frontend TypeScript/React analysis...")
        script_path = self.project_root / "scripts" / "frontend-dead-code-analyzer.py"
        output_file = self.output_dir / f"frontend_analysis_{self.timestamp}.json"
        
        try:
            cmd = [sys.executable, str(script_path)]
            result = subprocess.run(cmd, capture_output=True, text=True, cwd=str(self.project_root))
            
            if result.returncode == 0:
                # The script outputs to a fixed location, move it
                default_output = self.project_root / "scripts" / "frontend-analysis-report.json"
                if default_output.exists():
                    default_output.rename(output_file)
                    print(f"✓ Frontend analysis completed: {output_file}")
                    return output_file
                else:
                    print(f"✗ Frontend analysis output not found")
                    return None
            else:
                print(f"✗ Frontend analysis failed: {result.stderr}")
                return None
                
        except Exception as e:
            print(f"✗ Error running Frontend analysis: {e}")
            return None

    def analyze_python_service(self):
        """Analyze the Python chat service."""
        print("Analyzing Python chat service...")
        chat_service_path = self.project_root / "chat-service"
        
        analysis = {
            "summary": {
                "total_python_files": 0,
                "unused_functions": 0,
                "unused_imports": 0
            },
            "findings": []
        }
        
        try:
            python_files = list(chat_service_path.glob("**/*.py"))
            analysis["summary"]["total_python_files"] = len(python_files)
            
            for py_file in python_files:
                if py_file.name == "__init__.py":
                    continue
                    
                try:
                    with open(py_file, 'r') as f:
                        content = f.read()
                    
                    # Simple analysis for Python service
                    import_lines = [line for line in content.split('\n') if line.strip().startswith('import') or line.strip().startswith('from')]
                    
                    if len(import_lines) > 10:  # Threshold for too many imports
                        analysis["findings"].append({
                            "file": str(py_file),
                            "issue": "High number of imports",
                            "count": len(import_lines)
                        })
                
                except Exception as e:
                    print(f"Error analyzing {py_file}: {e}")
            
            output_file = self.output_dir / f"python_analysis_{self.timestamp}.json"
            with open(output_file, 'w') as f:
                json.dump(analysis, f, indent=2)
            
            print(f"✓ Python analysis completed: {output_file}")
            return output_file
            
        except Exception as e:
            print(f"✗ Error running Python analysis: {e}")
            return None

    def generate_comprehensive_report(self, analysis_files):
        """Generate a comprehensive report combining all analyses."""
        print("Generating comprehensive report...")
        
        comprehensive_report = {
            "metadata": {
                "project": "Green Mind",
                "analysis_timestamp": datetime.now().isoformat(),
                "analyzers_used": []
            },
            "summary": {
                "total_issues": 0,
                "high_priority_issues": 0,
                "medium_priority_issues": 0,
                "low_priority_issues": 0
            },
            "detailed_findings": {},
            "recommendations": []
        }
        
        # Load and combine all analysis results
        for analysis_file in analysis_files:
            if not analysis_file or not analysis_file.exists():
                continue
                
            try:
                with open(analysis_file, 'r') as f:
                    data = json.load(f)
                
                analyzer_name = analysis_file.stem.split('_')[0]
                comprehensive_report["metadata"]["analyzers_used"].append(analyzer_name)
                comprehensive_report["detailed_findings"][analyzer_name] = data
                
                # Count issues
                if "summary" in data:
                    summary = data["summary"]
                    if "unused_classes" in summary:
                        comprehensive_report["summary"]["high_priority_issues"] += summary.get("unused_classes", 0)
                    if "unused_methods" in summary or "classes_with_unused_methods" in summary:
                        comprehensive_report["summary"]["medium_priority_issues"] += summary.get("classes_with_unused_methods", 0)
                    if "dead_files" in summary:
                        comprehensive_report["summary"]["high_priority_issues"] += summary.get("dead_files", 0)
                
            except Exception as e:
                print(f"Error processing {analysis_file}: {e}")
        
        # Generate recommendations
        comprehensive_report["recommendations"] = self._generate_recommendations(comprehensive_report)
        
        # Calculate total issues
        comprehensive_report["summary"]["total_issues"] = (
            comprehensive_report["summary"]["high_priority_issues"] +
            comprehensive_report["summary"]["medium_priority_issues"] +
            comprehensive_report["summary"]["low_priority_issues"]
        )
        
        # Save comprehensive report
        output_file = self.output_dir / f"comprehensive_dead_code_report_{self.timestamp}.json"
        with open(output_file, 'w') as f:
            json.dump(comprehensive_report, f, indent=2)
        
        # Generate human-readable summary
        self._generate_human_readable_report(comprehensive_report)
        
        print(f"✓ Comprehensive report generated: {output_file}")
        return output_file

    def _generate_recommendations(self, report):
        """Generate actionable recommendations based on findings."""
        recommendations = []
        
        # Java-specific recommendations
        if "java" in report["detailed_findings"]:
            java_data = report["detailed_findings"]["java"]
            if java_data.get("unused_classes"):
                recommendations.append({
                    "category": "Java Classes",
                    "priority": "High",
                    "action": f"Remove {len(java_data['unused_classes'])} unused classes",
                    "files": java_data["unused_classes"][:5]  # Show first 5
                })
            
            if java_data.get("unused_methods"):
                method_count = sum(len(methods) for methods in java_data["unused_methods"].values())
                recommendations.append({
                    "category": "Java Methods",
                    "priority": "Medium",
                    "action": f"Review and remove {method_count} unused methods",
                    "details": "Focus on private methods first, as public methods might be API contracts"
                })
        
        # Frontend-specific recommendations
        if "frontend" in report["detailed_findings"]:
            frontend_data = report["detailed_findings"]["frontend"]
            if frontend_data.get("unused_components"):
                recommendations.append({
                    "category": "React Components",
                    "priority": "High",
                    "action": f"Remove {len(frontend_data['unused_components'])} unused components",
                    "files": frontend_data["unused_components"][:5]
                })
            
            if frontend_data.get("dead_files"):
                recommendations.append({
                    "category": "Dead Files",
                    "priority": "High",
                    "action": f"Delete {len(frontend_data['dead_files'])} unused files",
                    "files": frontend_data["dead_files"][:5]
                })
        
        # General recommendations
        recommendations.extend([
            {
                "category": "Process",
                "priority": "Medium",
                "action": "Set up pre-commit hooks to detect unused imports",
                "details": "Use tools like ESLint, SpotBugs, or Pylint"
            },
            {
                "category": "CI/CD",
                "priority": "Low",
                "action": "Add dead code detection to build pipeline",
                "details": "Run this analysis weekly and fail builds if dead code exceeds threshold"
            }
        ])
        
        return recommendations

    def _generate_human_readable_report(self, report):
        """Generate a human-readable markdown report."""
        output_file = self.output_dir / f"dead_code_summary_{self.timestamp}.md"
        
        with open(output_file, 'w') as f:
            f.write("# Dead Code Analysis Report\n\n")
            f.write(f"**Generated:** {report['metadata']['analysis_timestamp']}\n")
            f.write(f"**Project:** {report['metadata']['project']}\n\n")
            
            # Summary
            f.write("## Summary\n\n")
            summary = report["summary"]
            f.write(f"- **Total Issues:** {summary['total_issues']}\n")
            f.write(f"- **High Priority:** {summary['high_priority_issues']}\n")
            f.write(f"- **Medium Priority:** {summary['medium_priority_issues']}\n")
            f.write(f"- **Low Priority:** {summary['low_priority_issues']}\n\n")
            
            # Recommendations
            f.write("## Recommendations\n\n")
            for i, rec in enumerate(report["recommendations"], 1):
                f.write(f"### {i}. {rec['category']} ({rec['priority']} Priority)\n")
                f.write(f"**Action:** {rec['action']}\n\n")
                if "details" in rec:
                    f.write(f"*Details:* {rec['details']}\n\n")
                if "files" in rec:
                    f.write("**Affected Files:**\n")
                    for file in rec["files"]:
                        f.write(f"- `{file}`\n")
                    f.write("\n")
            
            # Next Steps
            f.write("## Next Steps\n\n")
            f.write("1. Review high-priority issues first\n")
            f.write("2. Verify that identified code is truly unused\n")
            f.write("3. Remove unused code incrementally\n")
            f.write("4. Set up automated detection in CI/CD\n")
            f.write("5. Regular scheduled analysis (weekly/monthly)\n\n")
        
        print(f"✓ Human-readable summary generated: {output_file}")

    def run_complete_analysis(self):
        """Run all analyzers and generate comprehensive report."""
        print(f"Starting comprehensive dead code analysis for Green Mind project...")
        print(f"Output directory: {self.output_dir}")
        
        analysis_files = []
        
        # Run all analyzers
        general_file = self.run_general_analysis()
        if general_file:
            analysis_files.append(general_file)
        
        java_file = self.run_java_analysis()
        if java_file:
            analysis_files.append(java_file)
        
        frontend_file = self.run_frontend_analysis()
        if frontend_file:
            analysis_files.append(frontend_file)
        
        python_file = self.analyze_python_service()
        if python_file:
            analysis_files.append(python_file)
        
        # Generate comprehensive report
        if analysis_files:
            comprehensive_file = self.generate_comprehensive_report(analysis_files)
            print(f"\n🎉 Analysis complete! Check {self.output_dir} for detailed reports.")
            return comprehensive_file
        else:
            print("❌ No analysis results to combine.")
            return None


def main():
    parser = argparse.ArgumentParser(description='Run comprehensive dead code analysis')
    parser.add_argument('--output-dir', default='reports', help='Output directory for reports')
    parser.add_argument('--project-root', default='/home/runner/work/green-mind/green-mind', help='Project root directory')
    
    args = parser.parse_args()
    
    analyzer = ComprehensiveAnalyzer(args.project_root, args.output_dir)
    analyzer.run_complete_analysis()


if __name__ == "__main__":
    main()
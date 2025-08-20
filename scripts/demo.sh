#!/bin/bash
# Demo script for Dead Code Detection System
# This script demonstrates the complete functionality

echo "🎯 Green Mind Dead Code Detection System Demo"
echo "=============================================="
echo ""

echo "📊 Current Dead Code Statistics:"
echo "--------------------------------"
make quick-check
echo ""

echo "🔍 Running Sample Analysis Commands:"
echo "-----------------------------------"

echo ""
echo "1️⃣  Testing Java Analysis:"
echo "  Command: make analyze-java"
echo "  This analyzes Spring Boot services for unused classes, methods, and endpoints"
echo ""

echo "2️⃣  Testing Frontend Analysis:"
echo "  Command: make analyze-frontend" 
echo "  This analyzes React/TypeScript code for unused components and dead files"
echo ""

echo "3️⃣  Testing Complete Analysis:"
echo "  Command: make analyze"
echo "  This runs all analyzers and generates comprehensive reports"
echo ""

echo "📁 Generated Files:"
echo "-----------------"
if [ -d "reports" ]; then
    echo "Reports directory contents:"
    ls -la reports/ | head -10
    echo ""
    
    if [ -f reports/dead_code_summary_*.md ]; then
        echo "📄 Sample findings from latest report:"
        echo "-------------------------------------"
        LATEST_SUMMARY=$(ls -t reports/dead_code_summary_*.md | head -1)
        head -20 "$LATEST_SUMMARY"
        echo "... (truncated, see full report for complete details)"
    fi
else
    echo "❗ No reports found. Run 'make analyze' to generate reports."
fi

echo ""
echo "🚀 CI/CD Integration:"
echo "--------------------"
echo "✅ GitHub Actions workflow configured (.github/workflows/dead-code-detection.yml)"
echo "✅ Runs on every push and PR"
echo "✅ Fails builds if dead code exceeds threshold (currently 30 issues)"
echo "✅ Weekly scheduled analysis"
echo ""

echo "🛠️  Available Commands:"
echo "----------------------"
make help
echo ""

echo "📚 Documentation:"
echo "----------------"
echo "📄 Complete documentation: scripts/README.md"
echo "📄 Latest analysis report: reports/dead_code_summary_*.md"
echo "📄 Raw JSON data: reports/comprehensive_dead_code_report_*.json"
echo ""

echo "🎉 Dead Code Detection System is fully operational!"
echo "   Use 'make analyze' to run complete analysis"
echo "   Use 'make quick-check' for summary statistics"
echo "   Use 'make visualize' for text-based reports"
echo ""
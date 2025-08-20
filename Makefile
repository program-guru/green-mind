# Dead Code Detection Makefile
# Provides convenient commands for running dead code analysis

.PHONY: help analyze analyze-java analyze-frontend analyze-python visualize clean

help:
	@echo "Dead Code Detection Commands:"
	@echo "  make analyze         - Run comprehensive dead code analysis"
	@echo "  make analyze-java    - Run Java Spring Boot analysis only"
	@echo "  make analyze-frontend - Run Frontend TypeScript/React analysis only"
	@echo "  make analyze-python  - Run Python service analysis only"
	@echo "  make visualize       - Generate visual reports (requires matplotlib)"
	@echo "  make clean          - Clean up generated reports"
	@echo "  make install-viz    - Install visualization dependencies"

analyze:
	@echo "🔍 Running comprehensive dead code analysis..."
	python3 scripts/run-dead-code-analysis.py --output-dir reports
	@echo "✅ Analysis complete! Check the 'reports' directory for results."

analyze-java:
	@echo "🔍 Running Java Spring Boot analysis..."
	python3 scripts/java-dead-code-analyzer.py
	@echo "✅ Java analysis complete!"

analyze-frontend:
	@echo "🔍 Running Frontend TypeScript/React analysis..."
	python3 scripts/frontend-dead-code-analyzer.py
	@echo "✅ Frontend analysis complete!"

analyze-python:
	@echo "🔍 Running Python service analysis..."
	python3 scripts/dead-code-detector.py --output reports/python-only-analysis.json
	@echo "✅ Python analysis complete!"

visualize:
	@echo "📊 Generating visual reports..."
	python3 scripts/visualize-dead-code.py --reports-dir reports --text-only
	@echo "💡 For charts, install matplotlib: make install-viz"

visualize-charts:
	@echo "📊 Generating visual charts..."
	python3 scripts/visualize-dead-code.py --reports-dir reports --output-chart reports/dead-code-summary.png --output-dashboard reports/dashboard-data.json

install-viz:
	@echo "📦 Installing visualization dependencies..."
	pip3 install matplotlib seaborn
	@echo "✅ Visualization dependencies installed!"

clean:
	@echo "🧹 Cleaning up reports..."
	rm -rf reports/
	rm -rf dead-code-reports/
	rm -f scripts/*-analysis-report.json
	@echo "✅ Reports cleaned!"

# Development commands
dev-setup:
	@echo "🛠️ Setting up development environment..."
	chmod +x scripts/*.py
	mkdir -p reports
	@echo "✅ Development setup complete!"

# CI/CD simulation
ci-check:
	@echo "🚀 Running CI/CD dead code check..."
	python3 scripts/run-dead-code-analysis.py --output-dir ci-reports
	@if [ -f ci-reports/comprehensive_dead_code_report_*.json ]; then \
		LATEST_REPORT=$$(ls -t ci-reports/comprehensive_dead_code_report_*.json | head -1); \
		HIGH_PRIORITY=$$(python3 -c "import json; data=json.load(open('$$LATEST_REPORT')); print(data['summary']['high_priority_issues'])"); \
		echo "Found $$HIGH_PRIORITY high priority issues"; \
		if [ "$$HIGH_PRIORITY" -gt 30 ]; then \
			echo "❌ Dead code threshold exceeded (threshold: 30)"; \
			exit 1; \
		else \
			echo "✅ Dead code check passed"; \
		fi; \
	fi

# Quick commands
quick-check:
	@echo "⚡ Quick dead code check..."
	python3 scripts/visualize-dead-code.py --reports-dir reports --text-only

# Generate documentation
docs:
	@echo "📚 Generating documentation..."
	@echo "Documentation is available in scripts/README.md"
	@echo "Latest analysis results:"
	@$(MAKE) quick-check
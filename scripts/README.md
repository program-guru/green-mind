# Dead Code Detection Tools

This directory contains comprehensive dead code detection tools for the Green Mind project, supporting Java Spring Boot, Python FastAPI, and TypeScript/React codebases.

## 🎯 Overview

The dead code detection system consists of specialized analyzers for each technology stack:

- **Java Spring Boot Analyzer**: Detects unused classes, methods, and REST endpoints
- **Frontend TypeScript/React Analyzer**: Finds unused components, hooks, types, and interfaces
- **Python Service Analyzer**: Identifies unused functions and imports
- **General Analyzer**: Cross-language analysis for file-level dead code detection

## 🚀 Quick Start

### Run Complete Analysis

```bash
# Run comprehensive analysis on the entire project
python3 scripts/run-dead-code-analysis.py --output-dir reports

# Run with custom project root
python3 scripts/run-dead-code-analysis.py --project-root /path/to/project --output-dir reports
```

### Run Individual Analyzers

```bash
# Java Spring Boot analysis only
python3 scripts/java-dead-code-analyzer.py

# Frontend TypeScript/React analysis only
python3 scripts/frontend-dead-code-analyzer.py

# General cross-language analysis
python3 scripts/dead-code-detector.py --output report.json
```

## 📊 Reports Generated

The analysis generates several types of reports:

### 1. Comprehensive Report (`comprehensive_dead_code_report_TIMESTAMP.json`)
- Combined results from all analyzers
- Issue categorization and prioritization
- Actionable recommendations

### 2. Human-Readable Summary (`dead_code_summary_TIMESTAMP.md`)
- Markdown format for easy reading
- Executive summary with key metrics
- Step-by-step recommendations

### 3. Individual Analyzer Reports
- `java_analysis_TIMESTAMP.json`: Spring Boot specific findings
- `frontend_analysis_TIMESTAMP.json`: React/TypeScript findings
- `python_analysis_TIMESTAMP.json`: Python service findings
- `general_analysis_TIMESTAMP.json`: Cross-language analysis

## 🔍 What It Detects

### Java Spring Boot
- ✅ Unused classes (not referenced anywhere)
- ✅ Unused methods (private methods not called)
- ✅ Potentially unused REST endpoints
- ✅ Spring component categorization
- ✅ JPA entity and repository identification

### TypeScript/React Frontend
- ✅ Unused React components
- ✅ Unused custom hooks
- ✅ Unused TypeScript interfaces and types
- ✅ Unused utility functions
- ✅ Dead files (not imported anywhere)
- ✅ Next.js page identification

### Python Services
- ✅ Unused function definitions
- ✅ Excessive import statements
- ✅ Module-level dead code

### Cross-Language
- ✅ Files not referenced across the project
- ✅ Import/export pattern analysis
- ✅ Directory-level dead code detection

## 🛠️ Tool Configuration

### Customizing Analysis

Each analyzer can be customized by modifying the respective Python scripts:

#### Java Analyzer Configuration
```python
# In java-dead-code-analyzer.py
# Skip certain method patterns
if method in ['main', 'toString', 'equals', 'hashCode', 'run']:
    continue

# Skip certain class patterns  
if (class_name.endswith('Application') or 
    class_name.endswith('Test')):
    continue
```

#### Frontend Analyzer Configuration
```python
# In frontend-dead-code-analyzer.py
# Skip Next.js special files
if any(special in str(file_path) for special in ['_app', '_document', 'layout']):
    continue
```

### Setting Dead Code Thresholds

Update the GitHub Actions workflow to adjust failure thresholds:

```yaml
# In .github/workflows/dead-code-detection.yml
# Set threshold - fail if more than 30 high priority issues
if [ "$HIGH_PRIORITY" -gt 30 ]; then
```

## 🔄 CI/CD Integration

### GitHub Actions Workflow

The project includes a GitHub Actions workflow (`.github/workflows/dead-code-detection.yml`) that:

- Runs on every push to main/develop branches
- Runs on pull requests to main
- Runs weekly on a schedule
- Comments on PRs with analysis results
- Fails builds if dead code exceeds threshold
- Uploads detailed reports as artifacts

### Manual CI/CD Integration

For other CI/CD systems, use this pattern:

```bash
#!/bin/bash
# CI script example

# Run analysis
python3 scripts/run-dead-code-analysis.py --output-dir ci-reports

# Check results
LATEST_REPORT=$(ls -t ci-reports/comprehensive_dead_code_report_*.json | head -1)
HIGH_PRIORITY=$(python3 -c "
import json
with open('$LATEST_REPORT') as f:
    data = json.load(f)
print(data['summary']['high_priority_issues'])
")

# Fail if threshold exceeded
if [ "$HIGH_PRIORITY" -gt 30 ]; then
    echo "Dead code threshold exceeded: $HIGH_PRIORITY issues found"
    exit 1
fi
```

## 📈 Interpreting Results

### Priority Levels

- **High Priority**: Unused classes, dead files, unused components
  - These should be removed as they contribute to code bloat
  - Safe to delete after verification

- **Medium Priority**: Unused methods, potentially unused endpoints
  - Review carefully as they might be part of public APIs
  - Consider deprecation before removal

- **Low Priority**: Excessive imports, minor code smells
  - Address during regular maintenance
  - Good candidates for automated cleanup

### False Positives

The analyzers may report false positives in these cases:

1. **Reflection-based usage** (common in Spring Boot)
2. **Dynamic imports** in JavaScript/TypeScript
3. **Framework lifecycle methods** that appear unused
4. **API endpoints** tested only externally
5. **Library code** meant for external consumption

Always verify findings before removing code.

## 🔧 Extending the Analyzers

### Adding New Patterns

To detect additional dead code patterns:

1. **Add pattern matching** in the respective analyzer
2. **Update categorization logic** 
3. **Add test cases** to verify detection
4. **Update documentation**

Example: Adding new Java annotation detection:

```python
# In java-dead-code-analyzer.py
def categorize_classes(self):
    for class_name, java_class in self.classes.items():
        annotations = [ann.lower() for ann in java_class.annotations]
        
        # Add new category
        if 'customannotation' in annotations:
            self.custom_components.add(class_name)
```

### Creating Language-Specific Analyzers

To add support for new languages:

1. Create `{language}-dead-code-analyzer.py`
2. Implement the standard interface:
   - `scan_files()`
   - `parse_file()`
   - `find_unused_*()` methods
   - `generate_report()`
3. Update `run-dead-code-analysis.py` to include the new analyzer

## 📚 Best Practices

### Regular Analysis
- Run analysis weekly in CI/CD
- Review reports during code reviews
- Set up notifications for threshold breaches

### Incremental Cleanup
- Remove dead code incrementally
- Start with files that have zero references
- Verify removal in staging environment

### Prevention
- Use IDE plugins for unused code detection
- Set up pre-commit hooks for immediate feedback
- Educate team on keeping codebase clean

### Maintenance
- Update analyzers for new framework versions
- Adjust thresholds based on project growth
- Review and refine detection patterns regularly

## 🐛 Troubleshooting

### Common Issues

1. **Script Permission Errors**
   ```bash
   chmod +x scripts/*.py
   ```

2. **Python Import Errors**
   ```bash
   # Ensure scripts are run from project root
   cd /path/to/green-mind
   python3 scripts/run-dead-code-analysis.py
   ```

3. **Large Codebase Timeouts**
   ```bash
   # Run individual analyzers separately
   python3 scripts/java-dead-code-analyzer.py
   python3 scripts/frontend-dead-code-analyzer.py
   ```

4. **False Positive Reports**
   - Review patterns in the analyzer scripts
   - Add exclusion rules for your specific use cases
   - Update skip conditions in the detection logic

### Getting Help

- Check the generated reports for detailed findings
- Review the script logs for error messages
- Examine the individual analyzer outputs for debugging
- Verify file paths and project structure

## 🎯 Future Enhancements

Planned improvements for the dead code detection system:

- [ ] Machine learning-based pattern recognition
- [ ] Integration with IDEs (VS Code, IntelliJ)
- [ ] Database query analysis for unused database objects
- [ ] Docker image analysis for unused dependencies
- [ ] Performance impact analysis of dead code
- [ ] Automated refactoring suggestions
- [ ] Historical trend analysis
- [ ] Integration with code coverage tools
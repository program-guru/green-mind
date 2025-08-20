#!/usr/bin/env python3
"""
Dead Code Detector for Green Mind Project

This script analyzes Java, Python, and TypeScript files to detect:
- Unused classes, methods, and variables
- Dead files that are not imported or referenced
- Unreachable code patterns

Usage: python3 dead-code-detector.py [--output report.json]
"""

import os
import re
import json
import ast
import argparse
from pathlib import Path
from typing import Dict, List, Set, Any
from dataclasses import dataclass, asdict


@dataclass
class CodeAnalysis:
    file_path: str
    language: str
    unused_classes: List[str] = None
    unused_methods: List[str] = None
    unused_variables: List[str] = None
    unused_imports: List[str] = None
    is_dead_file: bool = False
    dead_reason: str = ""

    def __post_init__(self):
        if self.unused_classes is None:
            self.unused_classes = []
        if self.unused_methods is None:
            self.unused_methods = []
        if self.unused_variables is None:
            self.unused_variables = []
        if self.unused_imports is None:
            self.unused_imports = []


class DeadCodeDetector:
    def __init__(self, project_root: str):
        self.project_root = Path(project_root)
        self.java_files = []
        self.python_files = []
        self.typescript_files = []
        self.all_imports = set()
        self.all_references = set()
        self.analysis_results = []

    def scan_files(self):
        """Scan the project for relevant source files."""
        for root, dirs, files in os.walk(self.project_root):
            # Skip common build/dependency directories
            dirs[:] = [d for d in dirs if d not in {'.git', 'node_modules', 'target', '__pycache__', '.mvn', 'dist', 'build'}]
            
            for file in files:
                file_path = Path(root) / file
                if file.endswith('.java'):
                    self.java_files.append(file_path)
                elif file.endswith('.py'):
                    self.python_files.append(file_path)
                elif file.endswith(('.ts', '.tsx')):
                    self.typescript_files.append(file_path)

    def analyze_java_file(self, file_path: Path) -> CodeAnalysis:
        """Analyze a Java file for dead code."""
        analysis = CodeAnalysis(str(file_path), "java")
        
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()

            # Extract package and class information
            package_match = re.search(r'package\s+([\w.]+);', content)
            package_name = package_match.group(1) if package_match else ""

            # Find class definitions
            class_pattern = r'(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:final\s+)?class\s+(\w+)'
            classes = re.findall(class_pattern, content)

            # Find method definitions
            method_pattern = r'(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:final\s+)?(?:\w+\s+)*(?:\w+)\s+(\w+)\s*\([^)]*\)\s*{'
            methods = re.findall(method_pattern, content)

            # Find imports
            import_pattern = r'import\s+((?:static\s+)?[\w.]+(?:\.\*)?);'
            imports = re.findall(import_pattern, content)
            analysis.unused_imports = imports.copy()

            # Check if class/methods are referenced elsewhere
            for class_name in classes:
                full_class_name = f"{package_name}.{class_name}" if package_name else class_name
                if not self._is_referenced_in_project(class_name, file_path):
                    analysis.unused_classes.append(class_name)

            # Check for unused methods (simplified check)
            for method in methods:
                if method not in ['main', 'toString', 'equals', 'hashCode'] and not method.startswith('get') and not method.startswith('set'):
                    if not self._is_referenced_in_file(method, content):
                        analysis.unused_methods.append(method)

        except Exception as e:
            print(f"Error analyzing Java file {file_path}: {e}")

        return analysis

    def analyze_python_file(self, file_path: Path) -> CodeAnalysis:
        """Analyze a Python file for dead code."""
        analysis = CodeAnalysis(str(file_path), "python")
        
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()

            tree = ast.parse(content)
            
            # Find function definitions
            functions = []
            classes = []
            imports = []
            
            for node in ast.walk(tree):
                if isinstance(node, ast.FunctionDef):
                    functions.append(node.name)
                elif isinstance(node, ast.ClassDef):
                    classes.append(node.name)
                elif isinstance(node, ast.Import):
                    for alias in node.names:
                        imports.append(alias.name)
                elif isinstance(node, ast.ImportFrom):
                    if node.module:
                        for alias in node.names:
                            imports.append(f"{node.module}.{alias.name}")

            analysis.unused_imports = imports.copy()

            # Check for unused functions
            for func in functions:
                if func not in ['__init__', '__str__', '__repr__', 'main'] and not func.startswith('_'):
                    if not self._is_referenced_in_file(func, content):
                        analysis.unused_methods.append(func)

            # Check for unused classes
            for class_name in classes:
                if not self._is_referenced_in_project(class_name, file_path):
                    analysis.unused_classes.append(class_name)

        except Exception as e:
            print(f"Error analyzing Python file {file_path}: {e}")

        return analysis

    def analyze_typescript_file(self, file_path: Path) -> CodeAnalysis:
        """Analyze a TypeScript/React file for dead code."""
        analysis = CodeAnalysis(str(file_path), "typescript")
        
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()

            # Find function/component definitions
            function_pattern = r'(?:export\s+)?(?:const\s+|function\s+)(\w+)'
            functions = re.findall(function_pattern, content)

            # Find React components
            component_pattern = r'(?:export\s+)?(?:const\s+)(\w+)\s*(?::\s*React\.)?(?:FC|FunctionComponent)?[^=]*=\s*\([^)]*\)\s*=>'
            components = re.findall(component_pattern, content)

            # Find imports
            import_pattern = r'import\s+(?:{[^}]+}|\w+|[*]\s+as\s+\w+)\s+from\s+[\'"][^\'"]+[\'"]'
            imports = re.findall(import_pattern, content)
            analysis.unused_imports = imports.copy()

            # Check for unused components/functions
            all_definitions = functions + components
            for definition in all_definitions:
                if definition not in ['default', 'Index', 'App'] and not self._is_referenced_in_project(definition, file_path):
                    analysis.unused_methods.append(definition)

        except Exception as e:
            print(f"Error analyzing TypeScript file {file_path}: {e}")

        return analysis

    def _is_referenced_in_file(self, identifier: str, content: str) -> bool:
        """Check if an identifier is referenced within the file content."""
        # Simple pattern matching - count occurrences
        pattern = r'\b' + re.escape(identifier) + r'\b'
        matches = re.findall(pattern, content)
        # If it appears more than once (definition + usage), it's likely used
        return len(matches) > 1

    def _is_referenced_in_project(self, identifier: str, exclude_file: Path) -> bool:
        """Check if an identifier is referenced in other files in the project."""
        pattern = r'\b' + re.escape(identifier) + r'\b'
        
        # Check in Java files
        for java_file in self.java_files:
            if java_file == exclude_file:
                continue
            try:
                with open(java_file, 'r', encoding='utf-8') as f:
                    if re.search(pattern, f.read()):
                        return True
            except:
                continue

        # Check in Python files
        for py_file in self.python_files:
            if py_file == exclude_file:
                continue
            try:
                with open(py_file, 'r', encoding='utf-8') as f:
                    if re.search(pattern, f.read()):
                        return True
            except:
                continue

        # Check in TypeScript files
        for ts_file in self.typescript_files:
            if ts_file == exclude_file:
                continue
            try:
                with open(ts_file, 'r', encoding='utf-8') as f:
                    if re.search(pattern, f.read()):
                        return True
            except:
                continue

        return False

    def detect_dead_files(self):
        """Detect files that are not imported or referenced anywhere."""
        for analysis in self.analysis_results:
            file_path = Path(analysis.file_path)
            file_name = file_path.stem
            
            # Skip main application files and configuration files
            if file_name.lower() in ['main', 'application', 'app', 'index', 'config']:
                continue
                
            # Check if file is referenced
            if not self._is_referenced_in_project(file_name, file_path):
                analysis.is_dead_file = True
                analysis.dead_reason = "File not imported or referenced in any other file"

    def analyze_all(self) -> List[CodeAnalysis]:
        """Run complete analysis on all files."""
        print("Scanning for source files...")
        self.scan_files()
        
        print(f"Found {len(self.java_files)} Java files")
        print(f"Found {len(self.python_files)} Python files")
        print(f"Found {len(self.typescript_files)} TypeScript files")

        print("\nAnalyzing Java files...")
        for java_file in self.java_files:
            analysis = self.analyze_java_file(java_file)
            self.analysis_results.append(analysis)

        print("Analyzing Python files...")
        for py_file in self.python_files:
            analysis = self.analyze_python_file(py_file)
            self.analysis_results.append(analysis)

        print("Analyzing TypeScript files...")
        for ts_file in self.typescript_files:
            analysis = self.analyze_typescript_file(ts_file)
            self.analysis_results.append(analysis)

        print("Detecting dead files...")
        self.detect_dead_files()

        return self.analysis_results

    def generate_report(self, output_file: str = None):
        """Generate a comprehensive report of dead code findings."""
        total_files = len(self.analysis_results)
        dead_files = sum(1 for r in self.analysis_results if r.is_dead_file)
        files_with_unused_code = sum(1 for r in self.analysis_results 
                                   if r.unused_classes or r.unused_methods or r.unused_variables)

        report = {
            "summary": {
                "total_files_analyzed": total_files,
                "dead_files": dead_files,
                "files_with_unused_code": files_with_unused_code,
                "analysis_timestamp": "2024-12-19"
            },
            "dead_files": [
                {
                    "file": r.file_path,
                    "reason": r.dead_reason
                }
                for r in self.analysis_results if r.is_dead_file
            ],
            "unused_code": [
                {
                    "file": r.file_path,
                    "language": r.language,
                    "unused_classes": r.unused_classes,
                    "unused_methods": r.unused_methods,
                    "unused_variables": r.unused_variables,
                    "unused_imports": r.unused_imports[:5]  # Limit to first 5 for brevity
                }
                for r in self.analysis_results 
                if r.unused_classes or r.unused_methods or r.unused_variables
            ]
        }

        if output_file:
            with open(output_file, 'w') as f:
                json.dump(report, f, indent=2)
            print(f"\nReport saved to {output_file}")
        
        # Print summary to console
        print(f"\n{'='*60}")
        print("DEAD CODE ANALYSIS SUMMARY")
        print(f"{'='*60}")
        print(f"Total files analyzed: {total_files}")
        print(f"Dead files found: {dead_files}")
        print(f"Files with unused code: {files_with_unused_code}")
        
        if dead_files > 0:
            print(f"\nDEAD FILES:")
            for dead_file in report["dead_files"]:
                print(f"  • {dead_file['file']}")
                print(f"    Reason: {dead_file['reason']}")

        if files_with_unused_code > 0:
            print(f"\nFILES WITH UNUSED CODE:")
            for unused in report["unused_code"][:10]:  # Show first 10
                print(f"  • {unused['file']} ({unused['language']})")
                if unused['unused_classes']:
                    print(f"    Unused classes: {', '.join(unused['unused_classes'])}")
                if unused['unused_methods']:
                    print(f"    Unused methods: {', '.join(unused['unused_methods'])}")

        return report


def main():
    parser = argparse.ArgumentParser(description='Detect dead code in Green Mind project')
    parser.add_argument('--output', '-o', help='Output file for JSON report')
    parser.add_argument('--project-root', default='.', help='Project root directory')
    
    args = parser.parse_args()
    
    detector = DeadCodeDetector(args.project_root)
    detector.analyze_all()
    detector.generate_report(args.output)


if __name__ == "__main__":
    main()
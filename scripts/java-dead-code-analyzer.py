#!/usr/bin/env python3
"""
Java Spring Boot Dead Code Analyzer

Specialized analyzer for Spring Boot applications that understands:
- Spring annotations (@Service, @Controller, @Repository, etc.)
- REST endpoints and their usage
- JPA entities and repository patterns
- Configuration classes

Usage: python3 java-dead-code-analyzer.py
"""

import os
import re
import json
from pathlib import Path
from typing import Dict, List, Set, Optional
from dataclasses import dataclass, asdict


@dataclass
class JavaClass:
    name: str
    package: str
    file_path: str
    annotations: List[str]
    methods: List[str]
    fields: List[str]
    implements: List[str]
    extends: Optional[str]
    is_interface: bool = False
    is_abstract: bool = False


@dataclass
class JavaMethod:
    name: str
    class_name: str
    annotations: List[str]
    parameters: List[str]
    return_type: str
    is_public: bool
    is_private: bool
    is_protected: bool


class SpringBootAnalyzer:
    def __init__(self, project_root: str):
        self.project_root = Path(project_root)
        self.java_files = []
        self.classes: Dict[str, JavaClass] = {}
        self.methods: Dict[str, JavaMethod] = {}
        self.spring_components = set()
        self.rest_endpoints = set()
        self.entity_classes = set()
        self.repository_interfaces = set()
        
    def scan_java_files(self):
        """Scan for Java files in the project."""
        for root, dirs, files in os.walk(self.project_root):
            # Skip build directories
            dirs[:] = [d for d in dirs if d not in {'.git', 'target', '.mvn', 'node_modules'}]
            
            for file in files:
                if file.endswith('.java'):
                    file_path = Path(root) / file
                    self.java_files.append(file_path)

    def parse_java_file(self, file_path: Path) -> Optional[JavaClass]:
        """Parse a Java file and extract class information."""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()

            # Extract package
            package_match = re.search(r'package\s+([\w.]+);', content)
            package_name = package_match.group(1) if package_match else ""

            # Extract class information
            class_pattern = r'(?:@[\w\s(),="\[\]{}.-]+\s*)*(?:public\s+|private\s+|protected\s+)?(?:static\s+)?(?:final\s+)?(?:abstract\s+)?(class|interface)\s+(\w+)(?:\s+extends\s+(\w+))?(?:\s+implements\s+([\w\s,<>]+))?'
            class_match = re.search(class_pattern, content, re.MULTILINE | re.DOTALL)
            
            if not class_match:
                return None

            class_type, class_name, extends_class, implements_list = class_match.groups()
            
            # Extract annotations for the class
            annotations = self._extract_annotations_before_position(content, class_match.start())
            
            # Extract methods
            method_pattern = r'(?:@[\w\s(),="\[\]{}.-]+\s*)*(?:public|private|protected)?\s*(?:static\s+)?(?:final\s+)?(?:abstract\s+)?(?:\w+\s+)*(\w+)\s+(\w+)\s*\([^)]*\)\s*(?:throws\s+[\w\s,]+)?\s*[{;]'
            methods = re.findall(method_pattern, content)
            method_names = [method[1] for method in methods if method[1] not in ['class', 'interface']]

            # Extract fields
            field_pattern = r'(?:public|private|protected)?\s*(?:static\s+)?(?:final\s+)?(\w+(?:<[^>]+>)?)\s+(\w+)\s*[=;]'
            fields = re.findall(field_pattern, content)
            field_names = [field[1] for field in fields]

            implements = []
            if implements_list:
                implements = [impl.strip() for impl in implements_list.split(',')]

            java_class = JavaClass(
                name=class_name,
                package=package_name,
                file_path=str(file_path),
                annotations=annotations,
                methods=method_names,
                fields=field_names,
                implements=implements,
                extends=extends_class,
                is_interface=(class_type == 'interface'),
                is_abstract=('abstract' in content[:class_match.start()] if class_match else False)
            )

            return java_class

        except Exception as e:
            print(f"Error parsing {file_path}: {e}")
            return None

    def _extract_annotations_before_position(self, content: str, position: int) -> List[str]:
        """Extract annotations that appear before a given position."""
        # Look backwards from position to find annotations
        text_before = content[:position]
        annotation_pattern = r'@(\w+)(?:\([^)]*\))?'
        annotations = []
        
        # Find annotations in the last 500 characters before the position
        search_text = text_before[-500:] if len(text_before) > 500 else text_before
        matches = re.findall(annotation_pattern, search_text)
        
        return matches

    def categorize_classes(self):
        """Categorize classes based on Spring Boot patterns."""
        for class_name, java_class in self.classes.items():
            annotations = [ann.lower() for ann in java_class.annotations]
            
            # Spring components
            spring_annotations = {'service', 'component', 'repository', 'controller', 'restcontroller', 'configuration'}
            if any(ann in spring_annotations for ann in annotations):
                self.spring_components.add(class_name)
            
            # REST controllers
            if 'restcontroller' in annotations or 'controller' in annotations:
                self.rest_endpoints.add(class_name)
            
            # JPA entities
            if 'entity' in annotations or 'table' in annotations:
                self.entity_classes.add(class_name)
            
            # Repository interfaces
            if 'repository' in annotations or java_class.is_interface and 'Repository' in class_name:
                self.repository_interfaces.add(class_name)

    def find_unused_classes(self) -> List[str]:
        """Find classes that are not referenced anywhere."""
        unused_classes = []
        
        for class_name, java_class in self.classes.items():
            # Skip main application classes and test classes
            if (class_name.endswith('Application') or 
                class_name.endswith('Test') or 
                'test' in java_class.file_path.lower()):
                continue
            
            # Skip Spring Boot auto-wired components (they're used by the framework)
            if class_name in self.spring_components:
                continue
            
            # Check if class is referenced in other files
            if not self._is_class_referenced(class_name, java_class.file_path):
                unused_classes.append(class_name)
        
        return unused_classes

    def find_unused_methods(self) -> Dict[str, List[str]]:
        """Find methods that are not called anywhere."""
        unused_methods = {}
        
        for class_name, java_class in self.classes.items():
            unused_in_class = []
            
            for method in java_class.methods:
                # Skip common framework methods
                if method in ['main', 'toString', 'equals', 'hashCode', 'run']:
                    continue
                
                # Skip getters/setters
                if method.startswith('get') or method.startswith('set') or method.startswith('is'):
                    continue
                
                # Skip Spring Boot lifecycle methods
                if method in ['configure', 'onApplicationEvent', 'postConstruct', 'preDestroy']:
                    continue
                
                # Check if method is called anywhere
                if not self._is_method_referenced(method, class_name):
                    unused_in_class.append(method)
            
            if unused_in_class:
                unused_methods[class_name] = unused_in_class
        
        return unused_methods

    def find_unused_rest_endpoints(self) -> List[str]:
        """Find REST endpoints that might be unused."""
        unused_endpoints = []
        
        for class_name in self.rest_endpoints:
            java_class = self.classes[class_name]
            
            try:
                with open(java_class.file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                # Find endpoint mappings
                endpoint_pattern = r'@(?:Get|Post|Put|Delete|Patch|Request)Mapping\s*\(\s*(?:value\s*=\s*)?["\']([^"\']+)["\']'
                endpoints = re.findall(endpoint_pattern, content)
                
                for endpoint in endpoints:
                    # This is a simplified check - in practice, you'd want to check against
                    # actual API usage, frontend calls, or API documentation
                    if not self._is_endpoint_documented_or_tested(endpoint):
                        unused_endpoints.append(f"{class_name}: {endpoint}")
            
            except Exception as e:
                print(f"Error analyzing REST endpoints in {java_class.file_path}: {e}")
        
        return unused_endpoints

    def _is_class_referenced(self, class_name: str, exclude_file: str) -> bool:
        """Check if a class is referenced in other files."""
        for file_path in self.java_files:
            if str(file_path) == exclude_file:
                continue
            
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                # Look for class usage patterns
                patterns = [
                    rf'\b{class_name}\b',  # Direct reference
                    rf'new\s+{class_name}\s*\(',  # Instantiation
                    rf'{class_name}\.class',  # Class reference
                    rf'@Autowired[^{{}}]*{class_name}',  # Spring injection
                ]
                
                for pattern in patterns:
                    if re.search(pattern, content):
                        return True
            
            except Exception:
                continue
        
        return False

    def _is_method_referenced(self, method_name: str, class_name: str) -> bool:
        """Check if a method is referenced anywhere."""
        for file_path in self.java_files:
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                # Look for method call patterns
                patterns = [
                    rf'\.{method_name}\s*\(',  # Method call
                    rf'{method_name}\s*\(',    # Direct call
                ]
                
                for pattern in patterns:
                    if re.search(pattern, content):
                        return True
            
            except Exception:
                continue
        
        return False

    def _is_endpoint_documented_or_tested(self, endpoint: str) -> bool:
        """Check if an endpoint is documented or tested (simplified check)."""
        # Check for references in test files
        for file_path in self.java_files:
            if 'test' not in str(file_path).lower():
                continue
            
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                if endpoint in content:
                    return True
            
            except Exception:
                continue
        
        return False

    def analyze(self) -> Dict:
        """Run complete analysis."""
        print("Scanning Java files...")
        self.scan_java_files()
        print(f"Found {len(self.java_files)} Java files")
        
        print("Parsing Java classes...")
        for file_path in self.java_files:
            java_class = self.parse_java_file(file_path)
            if java_class:
                full_name = f"{java_class.package}.{java_class.name}" if java_class.package else java_class.name
                self.classes[full_name] = java_class

        print(f"Parsed {len(self.classes)} Java classes")
        
        print("Categorizing classes...")
        self.categorize_classes()
        
        print("Finding unused code...")
        unused_classes = self.find_unused_classes()
        unused_methods = self.find_unused_methods()
        unused_endpoints = self.find_unused_rest_endpoints()
        
        return {
            "summary": {
                "total_classes": len(self.classes),
                "spring_components": len(self.spring_components),
                "rest_controllers": len(self.rest_endpoints),
                "entities": len(self.entity_classes),
                "repositories": len(self.repository_interfaces),
                "unused_classes": len(unused_classes),
                "classes_with_unused_methods": len(unused_methods),
                "unused_endpoints": len(unused_endpoints)
            },
            "unused_classes": unused_classes,
            "unused_methods": unused_methods,
            "unused_endpoints": unused_endpoints,
            "spring_components": list(self.spring_components),
            "entities": list(self.entity_classes),
            "repositories": list(self.repository_interfaces)
        }

    def generate_report(self, output_file: str = None):
        """Generate analysis report."""
        results = self.analyze()
        
        if output_file:
            with open(output_file, 'w') as f:
                json.dump(results, f, indent=2)
            print(f"Report saved to {output_file}")
        
        # Print summary
        summary = results["summary"]
        print(f"\n{'='*60}")
        print("JAVA SPRING BOOT DEAD CODE ANALYSIS")
        print(f"{'='*60}")
        print(f"Total classes: {summary['total_classes']}")
        print(f"Spring components: {summary['spring_components']}")
        print(f"REST controllers: {summary['rest_controllers']}")
        print(f"JPA entities: {summary['entities']}")
        print(f"Repository interfaces: {summary['repositories']}")
        print(f"Unused classes: {summary['unused_classes']}")
        print(f"Classes with unused methods: {summary['classes_with_unused_methods']}")
        print(f"Potentially unused endpoints: {summary['unused_endpoints']}")
        
        if results["unused_classes"]:
            print(f"\nUNUSED CLASSES:")
            for cls in results["unused_classes"]:
                print(f"  • {cls}")
        
        if results["unused_methods"]:
            print(f"\nCLASSES WITH UNUSED METHODS:")
            for cls, methods in results["unused_methods"].items():
                print(f"  • {cls}")
                for method in methods[:3]:  # Show first 3
                    print(f"    - {method}()")
                if len(methods) > 3:
                    print(f"    - ... and {len(methods) - 3} more")
        
        if results["unused_endpoints"]:
            print(f"\nPOTENTIALLY UNUSED REST ENDPOINTS:")
            for endpoint in results["unused_endpoints"][:10]:
                print(f"  • {endpoint}")


def main():
    analyzer = SpringBootAnalyzer('/home/runner/work/green-mind/green-mind')
    analyzer.generate_report('/home/runner/work/green-mind/green-mind/scripts/java-analysis-report.json')


if __name__ == "__main__":
    main()
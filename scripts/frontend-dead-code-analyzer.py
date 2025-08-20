#!/usr/bin/env python3
"""
TypeScript/React Dead Code Analyzer

Specialized analyzer for Next.js/React applications that understands:
- React components and their usage
- Next.js pages and routing
- Custom hooks
- TypeScript interfaces and types
- Import/export patterns

Usage: python3 frontend-dead-code-analyzer.py
"""

import os
import re
import json
import ast
from pathlib import Path
from typing import Dict, List, Set, Optional, Tuple
from dataclasses import dataclass


@dataclass
class TypeScriptFile:
    path: str
    exports: List[str]
    imports: Dict[str, str]  # import name -> source
    components: List[str]
    hooks: List[str]
    interfaces: List[str]
    types: List[str]
    functions: List[str]


class FrontendAnalyzer:
    def __init__(self, frontend_root: str):
        self.frontend_root = Path(frontend_root)
        self.ts_files = []
        self.parsed_files: Dict[str, TypeScriptFile] = {}
        self.all_exports = set()
        self.all_imports = set()
        self.component_usage = {}
        self.next_pages = set()
        
    def scan_frontend_files(self):
        """Scan for TypeScript/React files."""
        for root, dirs, files in os.walk(self.frontend_root):
            # Skip node_modules and build directories
            dirs[:] = [d for d in dirs if d not in {'node_modules', '.next', 'dist', 'build', '.git'}]
            
            for file in files:
                if file.endswith(('.ts', '.tsx', '.js', '.jsx')):
                    file_path = Path(root) / file
                    self.ts_files.append(file_path)

    def parse_typescript_file(self, file_path: Path) -> TypeScriptFile:
        """Parse a TypeScript/React file."""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()

            # Extract exports
            exports = self._extract_exports(content)
            
            # Extract imports
            imports = self._extract_imports(content)
            
            # Extract React components
            components = self._extract_components(content)
            
            # Extract custom hooks
            hooks = self._extract_hooks(content)
            
            # Extract TypeScript interfaces and types
            interfaces = self._extract_interfaces(content)
            types = self._extract_types(content)
            
            # Extract functions
            functions = self._extract_functions(content)

            return TypeScriptFile(
                path=str(file_path),
                exports=exports,
                imports=imports,
                components=components,
                hooks=hooks,
                interfaces=interfaces,
                types=types,
                functions=functions
            )

        except Exception as e:
            print(f"Error parsing {file_path}: {e}")
            return TypeScriptFile(str(file_path), [], {}, [], [], [], [], [])

    def _extract_exports(self, content: str) -> List[str]:
        """Extract all exports from the file."""
        exports = []
        
        # Named exports
        named_export_patterns = [
            r'export\s+(?:const|let|var|function|class|interface|type)\s+(\w+)',
            r'export\s+\{\s*([^}]+)\s*\}',
            r'export\s+\*\s+as\s+(\w+)',
        ]
        
        for pattern in named_export_patterns:
            matches = re.findall(pattern, content)
            for match in matches:
                if ',' in match:  # Handle destructured exports
                    exports.extend([name.strip() for name in match.split(',')])
                else:
                    exports.append(match)
        
        # Default export
        default_export_patterns = [
            r'export\s+default\s+(?:function\s+)?(\w+)',
            r'export\s+default\s+class\s+(\w+)',
        ]
        
        for pattern in default_export_patterns:
            matches = re.findall(pattern, content)
            exports.extend(matches)
        
        return exports

    def _extract_imports(self, content: str) -> Dict[str, str]:
        """Extract all imports from the file."""
        imports = {}
        
        # Import patterns
        import_patterns = [
            r'import\s+(\w+)\s+from\s+[\'"]([^\'"]+)[\'"]',  # default import
            r'import\s+\{\s*([^}]+)\s*\}\s+from\s+[\'"]([^\'"]+)[\'"]',  # named imports
            r'import\s+\*\s+as\s+(\w+)\s+from\s+[\'"]([^\'"]+)[\'"]',  # namespace import
        ]
        
        for pattern in import_patterns:
            matches = re.findall(pattern, content)
            for match in matches:
                if isinstance(match, tuple) and len(match) == 2:
                    import_names, source = match
                    if ',' in import_names:  # Handle multiple named imports
                        for name in import_names.split(','):
                            imports[name.strip()] = source
                    else:
                        imports[import_names.strip()] = source
        
        return imports

    def _extract_components(self, content: str) -> List[str]:
        """Extract React components."""
        components = []
        
        # React component patterns
        component_patterns = [
            r'(?:export\s+)?(?:const|let|var)\s+(\w+)\s*(?::\s*React\.FC|:\s*FunctionComponent)?[^=]*=\s*\([^)]*\)\s*=>',  # Arrow function components
            r'(?:export\s+)?function\s+(\w+)\s*\([^)]*\)',  # Function components
            r'(?:export\s+)?class\s+(\w+)\s+extends\s+(?:React\.)?Component',  # Class components
        ]
        
        for pattern in component_patterns:
            matches = re.findall(pattern, content)
            components.extend(matches)
        
        return components

    def _extract_hooks(self, content: str) -> List[str]:
        """Extract custom hooks."""
        hooks = []
        
        # Custom hook pattern (functions starting with 'use')
        hook_pattern = r'(?:export\s+)?(?:const|function)\s+(use\w+)'
        matches = re.findall(hook_pattern, content)
        hooks.extend(matches)
        
        return hooks

    def _extract_interfaces(self, content: str) -> List[str]:
        """Extract TypeScript interfaces."""
        interfaces = []
        
        interface_pattern = r'(?:export\s+)?interface\s+(\w+)'
        matches = re.findall(interface_pattern, content)
        interfaces.extend(matches)
        
        return interfaces

    def _extract_types(self, content: str) -> List[str]:
        """Extract TypeScript type definitions."""
        types = []
        
        type_pattern = r'(?:export\s+)?type\s+(\w+)\s*='
        matches = re.findall(type_pattern, content)
        types.extend(matches)
        
        return types

    def _extract_functions(self, content: str) -> List[str]:
        """Extract function definitions."""
        functions = []
        
        function_patterns = [
            r'(?:export\s+)?function\s+(\w+)\s*\(',
            r'(?:export\s+)?(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s+)?\([^)]*\)\s*=>',
        ]
        
        for pattern in function_patterns:
            matches = re.findall(pattern, content)
            functions.extend(matches)
        
        return functions

    def identify_next_pages(self):
        """Identify Next.js pages based on file structure."""
        for file_path in self.ts_files:
            # Check if file is in pages or app directory
            path_str = str(file_path)
            if ('/pages/' in path_str or '/app/' in path_str) and not path_str.endswith('.d.ts'):
                # Extract page name
                if '/pages/' in path_str:
                    page_name = Path(path_str).stem
                    if page_name not in ['_app', '_document', 'index']:
                        self.next_pages.add(page_name)
                elif '/app/' in path_str and path_str.endswith(('page.tsx', 'page.ts')):
                    # Extract route from app directory structure
                    app_index = path_str.find('/app/')
                    route_part = path_str[app_index + 5:]  # Remove '/app/'
                    route = route_part.replace('/page.tsx', '').replace('/page.ts', '')
                    if route:
                        self.next_pages.add(route)

    def find_unused_components(self) -> List[str]:
        """Find React components that are not used anywhere."""
        unused_components = []
        
        for file_path, parsed_file in self.parsed_files.items():
            for component in parsed_file.components:
                # Skip if it's a Next.js page component
                if any(page in component.lower() for page in self.next_pages):
                    continue
                
                # Skip default exports of page files
                if '/pages/' in file_path or '/app/' in file_path:
                    continue
                
                # Check if component is imported/used anywhere
                if not self._is_identifier_used(component, file_path):
                    unused_components.append(f"{component} (in {file_path})")
        
        return unused_components

    def find_unused_hooks(self) -> List[str]:
        """Find custom hooks that are not used anywhere."""
        unused_hooks = []
        
        for file_path, parsed_file in self.parsed_files.items():
            for hook in parsed_file.hooks:
                if not self._is_identifier_used(hook, file_path):
                    unused_hooks.append(f"{hook} (in {file_path})")
        
        return unused_hooks

    def find_unused_types_interfaces(self) -> List[str]:
        """Find TypeScript types and interfaces that are not used."""
        unused_types = []
        
        for file_path, parsed_file in self.parsed_files.items():
            for interface in parsed_file.interfaces:
                if not self._is_identifier_used(interface, file_path):
                    unused_types.append(f"interface {interface} (in {file_path})")
            
            for type_def in parsed_file.types:
                if not self._is_identifier_used(type_def, file_path):
                    unused_types.append(f"type {type_def} (in {file_path})")
        
        return unused_types

    def find_unused_functions(self) -> List[str]:
        """Find functions that are not used anywhere."""
        unused_functions = []
        
        for file_path, parsed_file in self.parsed_files.items():
            for function in parsed_file.functions:
                # Skip React components (they're handled separately)
                if function in parsed_file.components:
                    continue
                
                # Skip common utility function names
                if function in ['main', 'default', 'handler', 'middleware']:
                    continue
                
                if not self._is_identifier_used(function, file_path):
                    unused_functions.append(f"{function} (in {file_path})")
        
        return unused_functions

    def find_dead_files(self) -> List[str]:
        """Find files that are not imported anywhere."""
        dead_files = []
        
        for file_path in self.ts_files:
            # Skip Next.js special files
            if any(special in str(file_path) for special in ['_app', '_document', 'layout', 'page', 'loading', 'error']):
                continue
            
            # Skip if any export from this file is used
            parsed_file = self.parsed_files.get(str(file_path))
            if not parsed_file:
                continue
            
            file_is_used = False
            for export in parsed_file.exports:
                if self._is_identifier_used(export, str(file_path)):
                    file_is_used = True
                    break
            
            if not file_is_used:
                dead_files.append(str(file_path))
        
        return dead_files

    def _is_identifier_used(self, identifier: str, exclude_file: str) -> bool:
        """Check if an identifier is used in any other file."""
        for file_path in self.ts_files:
            if str(file_path) == exclude_file:
                continue
            
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                # Check for usage patterns
                patterns = [
                    rf'\b{re.escape(identifier)}\b',  # Direct reference
                    rf'import.*{re.escape(identifier)}.*from',  # Import
                    rf'<{re.escape(identifier)}[>\s]',  # JSX usage
                ]
                
                for pattern in patterns:
                    if re.search(pattern, content):
                        return True
            
            except Exception:
                continue
        
        return False

    def analyze(self) -> Dict:
        """Run complete frontend analysis."""
        print("Scanning frontend files...")
        self.scan_frontend_files()
        print(f"Found {len(self.ts_files)} TypeScript/React files")
        
        print("Parsing files...")
        for file_path in self.ts_files:
            parsed_file = self.parse_typescript_file(file_path)
            self.parsed_files[str(file_path)] = parsed_file
        
        print("Identifying Next.js pages...")
        self.identify_next_pages()
        
        print("Finding unused code...")
        unused_components = self.find_unused_components()
        unused_hooks = self.find_unused_hooks()
        unused_types = self.find_unused_types_interfaces()
        unused_functions = self.find_unused_functions()
        dead_files = self.find_dead_files()
        
        return {
            "summary": {
                "total_files": len(self.ts_files),
                "next_pages": len(self.next_pages),
                "unused_components": len(unused_components),
                "unused_hooks": len(unused_hooks),
                "unused_types_interfaces": len(unused_types),
                "unused_functions": len(unused_functions),
                "dead_files": len(dead_files)
            },
            "next_pages": list(self.next_pages),
            "unused_components": unused_components,
            "unused_hooks": unused_hooks,
            "unused_types_interfaces": unused_types,
            "unused_functions": unused_functions,
            "dead_files": dead_files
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
        print("FRONTEND (TYPESCRIPT/REACT) DEAD CODE ANALYSIS")
        print(f"{'='*60}")
        print(f"Total files: {summary['total_files']}")
        print(f"Next.js pages: {summary['next_pages']}")
        print(f"Unused components: {summary['unused_components']}")
        print(f"Unused hooks: {summary['unused_hooks']}")
        print(f"Unused types/interfaces: {summary['unused_types_interfaces']}")
        print(f"Unused functions: {summary['unused_functions']}")
        print(f"Dead files: {summary['dead_files']}")
        
        if results["unused_components"]:
            print(f"\nUNUSED COMPONENTS:")
            for comp in results["unused_components"][:10]:
                print(f"  • {comp}")
        
        if results["unused_hooks"]:
            print(f"\nUNUSED HOOKS:")
            for hook in results["unused_hooks"]:
                print(f"  • {hook}")
        
        if results["dead_files"]:
            print(f"\nDEAD FILES:")
            for file in results["dead_files"]:
                print(f"  • {file}")


def main():
    analyzer = FrontendAnalyzer('/home/runner/work/green-mind/green-mind/frontend')
    analyzer.generate_report('/home/runner/work/green-mind/green-mind/scripts/frontend-analysis-report.json')


if __name__ == "__main__":
    main()
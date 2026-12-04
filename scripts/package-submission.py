from pathlib import Path
import zipfile
import os

root = Path(__file__).resolve().parents[1]
output = root.parent / 'Project_G01_22i-1622_22i-1695_22i-7439.zip'
excluded = {'.git', 'node_modules', '.next', '.local', '.local-logs', 'artifacts', 'test-results', 'playwright-report', '__pycache__'}
with zipfile.ZipFile(output, 'w', zipfile.ZIP_DEFLATED) as archive:
    paths = []
    for directory, subdirs, names in os.walk(root):
        subdirs[:] = [name for name in subdirs if name not in excluded]
        paths.extend(Path(directory) / name for name in names)
    for path in sorted(paths):
        rel = path.relative_to(root)
        if not path.is_file() or any(part in excluded for part in rel.parts):
            continue
        if path.name.startswith('.env') and path.name != '.env.example':
            continue
        if path.name.endswith('.tsbuildinfo') or path.name in {'build-project.py', 'build-ui.py'}:
            continue
        archive.write(path, str(Path('campus-find-project') / rel))
with zipfile.ZipFile(output) as archive:
    assert archive.testzip() is None
    assert not any(any(part in excluded for part in Path(name).parts) for name in archive.namelist())
    assert 'campus-find-project/.env.example' in archive.namelist()
    assert 'campus-find-project/.env' not in archive.namelist()
print(f'Created and verified: {output}')

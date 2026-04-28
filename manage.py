import os
import sys
import subprocess
import time
from pathlib import Path


class SystemManager:
    """Unified manager for all backend operations."""
    
    def __init__(self):
        """Initialize system manager."""
        self.project_root = Path(__file__).resolve().parent
        self.python_exe = sys.executable
        self.setup_environment()
    
    def setup_environment(self):
        """Configure environment variables and Django settings."""
        os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'chicken_backend.settings')
        
        # TensorFlow optimization (suppress verbose startup messages)
        os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'
        os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'
        
        # Create required directories
        for dir_path in [self.project_root / 'media', self.project_root / 'logs']:
            dir_path.mkdir(parents=True, exist_ok=True)
    
    def run_command(self, cmd, description="", timeout=30):
        """Run a subprocess command safely."""
        try:
            if description:
                print(f"  {description}...", end=" ", flush=True)
            result = subprocess.run(cmd, timeout=timeout, capture_output=True, text=True)
            if description:
                print("✅" if result.returncode == 0 else "❌")
            return result
        except subprocess.TimeoutExpired:
            if description:
                print("⏱️ (timeout)")
            return None
        except Exception as e:
            if description:
                print(f"❌ ({str(e)})")
            return None
    
    def handle_setup(self):
        
        self.run_command(
            [self.python_exe, __file__, 'check'],
            "Django system check",
            timeout=10
        )
        
        # Run migrations
        print("\n📦 Database setup...")
        self.run_command(
            [self.python_exe, __file__, 'migrate'],
            "Applying migrations",
            timeout=30
        )
        
        # Check model file
        model_path = self.project_root / 'chicken_classifier_20260417_114134.keras'
        if model_path.exists():
            size_mb = model_path.stat().st_size / (1024 * 1024)
            print(f"  Model file found: {size_mb:.2f} MB ✅")
        else:
            print(f"  ⚠️ Model file not found at {model_path}")
        
        print("\n✅ Setup complete!\n")
    
    def handle_check(self):
        """Run system health check."""
        print("\n" + "=" * 60)
        print("🔍 SYSTEM CHECK")
        print("=" * 60 + "\n")
        
        # Django check
        print("🔍 Django system check...", end=" ", flush=True)
        result = self.run_command(
            [self.python_exe, __file__, 'check', '--deploy'],
            "",
            timeout=10
        )
        
        # Database check
        print("🔍 Database connection...", end=" ", flush=True)
        result = self.run_command(
            [self.python_exe, __file__, 'shell', '-c', 
             'from django.db import connection; connection.ensure_connection(); print("OK")'],
            "",
            timeout=10
        )
        
        # Model file check
        model_path = self.project_root / 'chicken_classifier_20260417_114134.keras'
        print("🔍 Model file...", end=" ", flush=True)
        if model_path.exists():
            size_mb = model_path.stat().st_size / (1024 * 1024)
            print(f"✅ ({size_mb:.2f} MB)")
        else:
            print("❌ (not found)")
        
        # Directories check
        print("🔍 Directories...", end=" ", flush=True)
        dirs_ok = all((self.project_root / d).exists() for d in ['media', 'logs', 'api', 'chicken_backend'])
        print("✅" if dirs_ok else "❌")
        
        print()
    
    def handle_runserver(self, args):
                
        # Use Django's runserver without heavy checks
        from django.core.management import execute_from_command_line
        # Bind to localhost by default to avoid exposing the dev server.
        execute_from_command_line(['manage.py', 'runserver', '127.0.0.1:8000'])
    
    def handle_makemigrations(self, args):
        """Create migrations for api app."""
        from django.core.management import execute_from_command_line
        if len(args) == 1:  # Just 'makemigrations' with no app specified
            execute_from_command_line(['manage.py', 'makemigrations', 'api'])
        else:
            execute_from_command_line(['manage.py'] + args)
    
    def handle_migrate(self, args):
        """Run database migrations."""
        from django.core.management import execute_from_command_line
        execute_from_command_line(['manage.py', 'migrate'] + args[1:])
    
    def handle_shell(self, args):
        """Django interactive shell."""
        from django.core.management import execute_from_command_line
        execute_from_command_line(['manage.py', 'shell'] + args[1:])
    
    def handle_help(self):
        """Show help message."""
        print(__doc__)
           
    def run(self, args):
        """Main entry point for all commands."""
        if not args or args[0] in ['help', '--help', '-h', '']:
            self.handle_help()
            return
        
        command = args[0]
        
        # Custom commands
        if command == 'setup':
            self.handle_setup()
        elif command == 'check':
            self.handle_check()
        elif command == 'runserver':
            self.handle_runserver(args)
        elif command == 'makemigrations':
            self.handle_makemigrations(args)
        elif command == 'migrate':
            self.handle_migrate(args)
        elif command == 'shell':
            self.handle_shell(args)
        else:
            # Pass through to Django management
            try:
                from django.core.management import execute_from_command_line
                execute_from_command_line(['manage.py'] + args)
            except ImportError as exc:
                raise ImportError(
                    "Couldn't import Django. Is it installed?"
                ) from exc


def main():
    """Entry point."""
    manager = SystemManager()
    manager.run(sys.argv[1:])


if __name__ == '__main__':
    main()

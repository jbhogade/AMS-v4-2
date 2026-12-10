#-------------- Start Code for Django management entry point -----------------
"""Command-line entry point for Django management commands."""
import os
import sys

def main():
    """Load the project settings and dispatch the requested command."""
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
    from django.core.management import execute_from_command_line
    execute_from_command_line(sys.argv)

if __name__ == "__main__":
    main()
#-------------- End of the code ------------------------------

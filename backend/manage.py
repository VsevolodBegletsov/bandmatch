#!/usr/bin/env python3
"""Django's command-line utility for administrative tasks."""
import os
import sys


def main():
    """Run administration tasks."""
    # Import here to avoid side effects
    from django.core.management import execute_from_command_line
    
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'bandmatch.settings.base')
    execute_from_command_line(sys.argv)


if __name__ == '__main__':
    main()

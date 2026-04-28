import os
import django
from django.conf import settings

os.environ.setdefault('DJANGO_SETTINGS_MODULE','chicken_backend.settings')
django.setup()
from django.db import connection

print('DATABASES:', settings.DATABASES['default'])
print('\nTables in DB:')
with connection.cursor() as cursor:
    tables = connection.introspection.table_names()
    for t in tables:
        print('-', t)

print('\nDoes api_prediction exist?', 'api_prediction' in tables)

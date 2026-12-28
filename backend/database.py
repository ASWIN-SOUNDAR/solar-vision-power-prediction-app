import pymysql
from pymysql.cursors import DictCursor

def get_connection():
    return pymysql.connect(
        host="127.0.0.1",
        user="solarvision_user",
        password="SolarVision@2026",
        database="solarvision_db",
        port=3306,
        cursorclass=DictCursor,
        autocommit=True
    )
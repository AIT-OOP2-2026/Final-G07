from peewee import SqliteDatabase

# データベースのファイル名
DATABASE_FILE = 'my_database.db'

# データベース接続の定義
db = SqliteDatabase(DATABASE_FILE)

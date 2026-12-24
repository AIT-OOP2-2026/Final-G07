# 入力項目の一覧。この順番で1画面ずつ出す
#
# 項目を増やすときは、ここに1行足して、次の2つのファイルを作る
#   static/js/<key>.js   … 画面を <key>-ui に作り、get<Key>() と reset<Key>() を用意する
#   static/css/<key>.css … 見た目
# お題（questions.py の get_random_question と TEST_QUESTION）にも、同じ key の正解を足す
FIELDS = [
    {'key': 'name', 'label': '名前'},
    {'key': 'age', 'label': '年齢'},
    {'key': 'phone', 'label': '電話番号'},
]

# テストモード（/game?test=1）で出すお題
TEST_QUESTION = {
    'name': 'てすと',
    'age': '020',
    'phone': '09001234567',
}

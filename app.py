from flask import Flask, render_template, jsonify, request
from models import initialize_database, Score, NICKNAME_MAX_LENGTH
from questions import get_random_question
from fields import FIELDS, TEST_QUESTION

# ランキングに表示する件数
RANKING_LIMIT = 20
# スタート画面のランキングに表示する件数
START_RANKING_LIMIT = 5

app = Flask(__name__)

# データベースの初期化
initialize_database()


def is_test_mode():
    """URLの最後に ?test=1 が付いていたらテストモード"""
    return request.args.get('test') == '1'


def get_top_scores(limit):
    """クリアタイムが速い順にスコアを返す"""
    return Score.select().order_by(Score.time_ms, Score.created_at).limit(limit)


# スタート画面（ランキングとスタートボタン）
@app.route('/')
def start():
    return render_template('start.html', scores=get_top_scores(START_RANKING_LIMIT))


# ゲーム画面
@app.route('/game')
def game():
    return render_template(
        'game.html',
        fields=FIELDS,
        test_mode=is_test_mode(),
        nickname_max_length=NICKNAME_MAX_LENGTH,
    )


# ランキング画面（クリアタイムが速い順）
@app.route('/ranking')
def ranking():
    return render_template('ranking.html', scores=get_top_scores(RANKING_LIMIT))


# お題を1つ渡す
@app.route('/api/question')
def api_question():
    if is_test_mode():
        return jsonify(TEST_QUESTION)
    return jsonify(get_random_question())


# タイムを保存する
@app.route('/api/scores', methods=['POST'])
def api_scores():
    data = request.get_json(silent=True) or {}
    nickname = str(data.get('nickname', '')).strip()
    time_ms = data.get('time_ms')

    if not nickname or len(nickname) > NICKNAME_MAX_LENGTH:
        return jsonify({'error': f'ニックネームは1〜{NICKNAME_MAX_LENGTH}文字で入力してください'}), 400
    if not isinstance(time_ms, int) or isinstance(time_ms, bool) or time_ms <= 0:
        return jsonify({'error': 'タイムが正しくありません'}), 400

    score = Score.create(nickname=nickname, time_ms=time_ms)
    return jsonify({'id': score.id, 'nickname': score.nickname, 'time_ms': score.time_ms}), 201


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8080, debug=True)

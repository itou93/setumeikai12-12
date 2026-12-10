const deptNames = {
    'stamp-a': '電子機械科',
    'stamp-b': '情報技術科',
    'stamp-c': '情報処理科',
    'stamp-d': '服飾デザイン科',
    'stamp-e': '食物調理科',
    'stamp-f': '流通経済科'
};

let clickCount = 0;
let clickTimer = null;

// 案内メッセージ＆「3D体験画面へ移動」ボタン表示制御
//status: 状態ラベル(「スキャン中」等)　/　message: 案内文　/isSuccess :成功状態か(true or false)
function updateSoftLog(status, message, isSuccess = true) {
    //画面上の状態バッチ・メッセージ欄・テスト画面へ進むボタンを取得
    const statusEl = document.getElementById('log-status');
    const msgEl = document.getElementById('log-message');
    const btnEl = document.getElementById('btn-to-test');

    //要素が画面に存在するときだけ書き換えを実行
    if (statusEl && msgEl) {
        statusEl.textContent = status;
        if (isSuccess) {
            // [成功時]　バッジを緑色にして、次へ進むボタンを表示する
            statusEl.style.background = '#d1fae5';
            statusEl.style.color = '#047857';
            if (btnEl) btnEl.style.display = 'block';
        } else {
            //[通常・スキャン中]バッジをグレーにして、次へ進むボタンは隠しておく
            statusEl.style.background = '#e2e8f0';
            statusEl.style.color = '#475569';
            if (btnEl) btnEl.style.display = 'none';
        }
        //メッセージ本文を書き換える
        msgEl.textContent = message;
    }
}

//　起動中のスマホカメラを完全に停止して解放する関数
function stopWebcamStream() {
    try {
        //画面内にあるすべての<video>タグを探す
        const videoElems = document.querySelectorAll('video');
        videoElems.forEach(video => {
            //カメラ映像のストリーム(srcObject)が接続されている場合
            if (video.srcObject) {
                const stream = video.srcObject;
                //　映像・音声のトラック(通信経路)を1つずつ完全に停止する
                const tracks = stream.getTracks();
                tracks.forEach(track => track.stop());
                //videoタグとの接続をnullにしてメモリを開放する
                video.srcObject = null;
            }
        });
    } catch (e) {
        //すでにカメラが止まっている場合などのエラーは無視して警告ログだけ出す
        console.warn("カメラ停止処理エラー:", e);
    }
}

// ARマーカーを「見つけた瞬間」と「見失った瞬間」の動きを登録する関数
function bindMarkerEvents() {
    //校章マーカー用のARオブジェクトを取得
    const m1 = document.getElementById('ar-marker-1');
    if (m1) {
        //　１ カメラがマーカーを認識した瞬間(maekerFound)の処理
        m1.addEventListener('markerFound', function() {
            console.log("検出成功: 校章マーカー (ar-marker-1)");
            //画面下の案内パネルを「検出成功」に変え、次の画面へ進むボタンを表示する
            updateSoftLog('検出成功！', '🎉 校章マーカーを読み取りました！下のボタンから体験画面へ進んでね', true);
        });
        
        //　２ カメラからマーカーが外れた瞬間(maekerLost)の処理
        m1.addEventListener('markerLost', function() {
            console.log("マーカー喪失: ar-marker-1");
            //画面下の案内パネルを「スキャン中」に戻して進むボタンを隠す
            updateSoftLog('スキャン中', '近くに読み取れるものがあるかも！ボタンを押してみよう', false);
        });
    }
}

//HTMLの読み込みが完了したタイミングで、自動的にマーカー監視をスタートさせる
window.addEventListener('DOMContentLoaded', () => {
    bindMarkerEvents();
});

//ブラウザの「戻る」ボタンやタブを閉じる直前(beforeunload)に、カメラを停止させる安全装置
window.addEventListener('beforeunload', () => {
    stopWebcamStream();
});

//「戻る」ボタンを押した時の処理（カメラを停止したからメニュー画面へ移動）
function goBack() {
    stopWebcamStream();
    window.location.href = 'menu.html';
}

//「体験画面へ進む」ボタンを押して時の処理(カメラを停止してからマーカーレスAR画面へ移動)
function switchToMarkerless() {
    stopWebcamStream();
    window.location.href = './test.html';
}

//説明画面を素地手AR.jsのカメラ空間を起動する関数
function startAR() {
    // １ 最初に表示されている説明画面があればHTMLから削除する
    const screen = document.getElementById('explanation-screen');
    if (screen) {
        screen.remove();
    }

    //　２ AR空間を入れる箱があり、かつまだARシーンが作られていない場合のみ実行
    const container = document.getElementById('ar-container');
    if (container && !document.getElementById('ar-scene')) {
        container.innerHTML = `
            <a-scene 
                id="ar-scene"
                embedded 
                arjs="sourceType: webcam; debugUIEnabled: false; patternRatio: 0.7; trackingMethod: best;" 
                vr-mode-ui="enabled: false">
            
                <a-entity light="type: ambient; color: #ffffff; intensity: 1.8;"></a-entity>

                <a-marker type="pattern" url="./patt/pattern-koshou.patt" patternRatio="0.7" id="ar-marker-1"></a-marker>

                <a-entity camera></a-entity>
            </a-scene>
        `;

        //　３ HTMLとして書き込んだ直後はA-frame側の準備が間に合わないことがあるから0.3秒待ってから見つけた・見失ったの監視処理
        setTimeout(() => {
            bindMarkerEvents();
        }, 300);
    }
}

// 解放動画一覧モーダル制御（1学科1動画表示）
function openCollection() {
    const modal = document.getElementById('collection-modal');
    //displayをflexにすることで非表示だったモーダルを画面中央に表示する
    if (modal) modal.style.display = 'flex';
}

//解放動画一覧のポップアップ画面を閉じる関数
function closeCollection() {
    const modal = document.getElementById('collection-modal');
    if (modal) modal.style.display = 'none';
}

function selectDepartment(deptKey) {
    openDeptVideos(deptKey);
}

//学科ボタンが押されたときに、その学科の動画一覧を開く関数
function openDeptVideos(deptKey) {
    //　１ 学科動画用のモーダル画面・タイトル欄・動画表示エリアを取得する
    const modal = document.getElementById('dept-video-modal');
    const title = document.getElementById('dept-title');
    const list = document.getElementById('dept-video-list');
    
    //　２ モーダル上部のタイトルを「○○科」の動画に書き換える
    if (title) title.textContent = `${deptNames[deptKey] || '学科'} の動画`;
    
    if (list) {
        //前回開いたときの表示が残らないように中身を空にする
        list.innerHTML = '';

        //　３ 6学科それぞれの保存用フラグ名・タイトル・動画ファイルの場所の一覧
        const deptVideoData = {
            'stamp-a': { id: 'stamp-a-flag', title: '電子機械科 紹介動画', src: '動画/denki.mp4' },
            'stamp-b': { id: 'stamp-b-flag', title: '情報技術科 紹介動画', src: '動画/newjgvideo.mp4' },
            'stamp-c': { id: 'stamp-c-flag', title: '情報処理科 紹介動画', src: '動画/syougyou.mp4' },
            'stamp-d': { id: 'stamp-d-flag', title: '服飾デザイン科 紹介動画', src: '動画/hukude.mp4' },
            'stamp-e': { id: 'stamp-e-flag', title: '食物調理科 紹介動画', src: '動画/syokutyou.mp4' },
            'stamp-f': { id: 'stamp-f-flag', title: '流通経済科 紹介動画', src: '動画/syougyou.mp4' }
        };

        //選ばれた学科のデータを1件取り出す
        const videoInfo = deptVideoData[deptKey];

        if (videoInfo) {
            let isUnlocked = false;

            //　４ スマホのブラウザ保存領域に「解放済み」が記録されているか確認
            try {
                isUnlocked = (localStorage.getItem(videoInfo.id) === '1');
            } catch (e) {
                //プライベートブラウザ等で保存領域にアクセスできない場合は未確認（false）扱いにする
                isUnlocked = false;
            }

            //　５ 表示用の箱を作り、解放状態に応じたクラス名（unlocked / locked）をつける
            const div = document.createElement('div');
            div.className = `video-item ${isUnlocked ? 'unlocked' : 'locked'}`;

            if (isUnlocked) {
                //[解放済みの場合] 鍵が開いたアイコンと、再生可能な動画プレーヤーを組み立てる
                div.innerHTML = `
                    <p style="font-weight:bold; margin:0 0 8px 0; color:#059669;">🔓 ${videoInfo.title}</p>
                    <video src="${videoInfo.src}" controls style="width:100%; border-radius:8px; display:block;"></video>
                `;
            } else {
                div.innerHTML = `
                    <p style="font-weight:bold; margin:0; color:#475569;">🔒 ${videoInfo.title}</p>
                    <div class="secret-box" style="background:#cbd5e1; border-radius:10px; padding:20px; text-align:center; margin-top:8px;">
                        <div class="secret-icon" style="font-size:36px; font-weight:bold; color:#64748b; margin-bottom:4px;">❓</div>
                        <small style="color:#64748b; font-weight:bold;">ARマーカーを探して解放しよう！</small>
                    </div>
                `;
            }
            //組み立てたHTMLを画面のリストに追加する
            list.appendChild(div);
        }
    }
    
    //　６ 学科一覧のモーダルを閉じて、今作った個別動画モーダルを画面に表示する
    const collectionModal = document.getElementById('collection-modal');
    if (collectionModal) collectionModal.style.display = 'none';
    if (modal) modal.style.display = 'flex';
}

function closeDeptVideos() {
    //　１ 個別動画モーダルと、元の学科一覧モーダルを取得
    const deptModal = document.getElementById('dept-video-modal');
    const collectionModal = document.getElementById('collection-modal');
    
    if (deptModal) {
        //　２ モーダル内の動画をすべて取得して一時停止する
        const videos = deptModal.querySelectorAll('video');
        videos.forEach(v => v.pause());
        
        //個別動画モーダルを非表示にする
        deptModal.style.display = 'none';
    }
    
        //　３ 元の学科一覧モーダルを再び画面に表示する
    if (collectionModal) {
        collectionModal.style.display = 'flex';
    }
}
//タイトル部分を5回連続タップしたときリセットするテスト用機能(隠しコマンド)
function handleTitleClick() {
    //　１ タップ回数を1増やし、前回セットした「回数リセット用タイマー」をキャンセル
    clickCount++;
    clearTimeout(clickTimer);

    // ２　5回以上連続でタップされた場合の処理
    if (clickCount >= 5) {
        //カウントを０に戻し、誤操作防止の確認ダイアログ(OK / キャンセル)を出す
        clickCount = 0;
        if (confirm('【開発者コマンド】スタンプと解放状況を全リセットしますか？')) {
            //ＯＫが押されたら、ブラウザに保存された解放フラグ(localStorage)をすべて消去
            try { localStorage.clear(); } catch(e){}
            alert('すべての進行状況をリセットしました！');
            //　画面を再読み込み(リロード)して初期状態に戻る
            location.reload();
        }
    } else {
        //　３ まだ5回に達していない場合、1.5秒次のタップがなければカウントを0に戻す
        clickTimer = setTimeout(() => {
            clickCount = 0;
        }, 1500);
    }
}
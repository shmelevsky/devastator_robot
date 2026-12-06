var xmlhttp;

function request(url) {
    xmlhttp = new XMLHttpRequest();
    xmlhttp.open("GET", url, true);
    xmlhttp.send();
}

function bindHold(id, onStart, onEnd) {
    var button = document.getElementById(id);
    if (!button) return;
    var release = function(event) {
        if (event) event.preventDefault();
        button.classList.remove('active');
        onEnd();
    };
    button.addEventListener('pointerdown', function(event) {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        button.classList.add('active');
        requestLandscapeFullscreen();
        onStart();
    });
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
}

function requestLandscapeFullscreen() {
    if (window.matchMedia('(orientation: landscape)').matches && !document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().then(function() {
            if (screen.orientation && screen.orientation.lock) {
                screen.orientation.lock('landscape').catch(function() {});
            }
        }).catch(function() {});
    }
}

function toggleFullscreen() {
    if (document.fullscreenElement) {
        document.exitFullscreen().catch(function() {});
    } else if (document.documentElement.requestFullscreen) {
        requestLandscapeFullscreen();
        if (!window.matchMedia('(orientation: landscape)').matches) {
            document.documentElement.requestFullscreen().catch(function() {});
        }
    }
}

function init() {
    window.addEventListener('orientationchange', requestLandscapeFullscreen);
    bindHold('forward', forward, stop);
    bindHold('left', left, stop);
    bindHold('right', right, stop);
    bindHold('backward', backward, stop);
    bindHold('servo_r', servo_r, servo_s);
    bindHold('servo_l', servo_l, servo_s);
    bindHold('servo_u', servo_u, servo_s);
    bindHold('servo_d', servo_d, servo_s);

    get_cur_speed();
    get_cur_color();
    setInterval(function() {
        get_data('/get_ping', 'ping');
        get_data('/get_distance', 'distance' )
        get_data('/get_current', 'current' )
        get_data('/get_voltage', 'voltage' )
    }, 2000);


}
function forward() {
    request('/forward');
}
function left() {
    request('/left');
}
function right() {
    request('/right');
}
function backward() {
    request('/backward');
}
function stop() {
    request('/stop');
}


function servo_r() {
    request('/servo_r');
}

function servo_l() {
    request('/servo_l');
}

function servo_u() {
    request('/servo_u');
}

function servo_d() {
    request('/servo_d');
}

function servo_s() {
    request('/servo_s');
}

function servo_m() {
    request('/servo_m');
}




function get_data(url,selector_id) {
    var xmlhttp2;
    xmlhttp2=new XMLHttpRequest();
    xmlhttp2.open('POST', url, true);
    xmlhttp2.setRequestHeader('Content-Type', 'application/json; charset=utf-8');
    xmlhttp2.onload = function () {
        if (xmlhttp2.status === 200) {
            var response = JSON.parse(xmlhttp2.responseText);
            document.getElementById(selector_id).innerHTML = response;
        } else if (xmlhttp2.status !== 200) {
            console.log('Request failed.  Returned status of ' + xmlhttp2.status);
        }
    };
    xmlhttp2.send();

}
function speed_changer() {
    var speed = document.getElementById('speed');
    if (Number(speed.innerHTML) === 4) {
        speed.innerHTML = '1';
    } else {
        speed.innerHTML = Number(speed.innerHTML) + 1;
    }
    var xmlhttp3;
    xmlhttp3 = new  XMLHttpRequest();
    xmlhttp3.open('POST', '/transmisson', true);
    xmlhttp3.setRequestHeader('Content-Type', 'application/json; charset=utf-8');
    xmlhttp3.send(JSON.stringify({'speed': speed.innerHTML}));

}
function get_cur_speed() {
    var xmlhttp4;
    xmlhttp4 = new XMLHttpRequest();
    xmlhttp4.open('GET', '/transmisson', true);
    xmlhttp4.setRequestHeader('Content-Type', 'application/json; charset=utf-8');
    xmlhttp4.onload = function () {
        if (xmlhttp4.status === 200) {
            var resp = JSON.parse(xmlhttp4.responseText);
            document.getElementById('speed').innerHTML = resp;
        } else if (xmlhttp4.status !== 200) {
            console.log('Request failed.  Returned status of ' + xmlhttp4.status);
        }
    };
    xmlhttp4.send();

}
cur_color = 'green';
function set_color() {
    var xhtp;
    xhtp = new XMLHttpRequest();
    var color_el = document.getElementById('set_color');
    if (this.cur_color === 'green') {
        color_el.style.backgroundColor = "blue";
        this.cur_color = 'blue'
    } else if (this.cur_color === 'blue') {
        color_el.style.backgroundColor = 'red';
        this.cur_color = 'red'
    } else if (this.cur_color === 'red') {
        color_el.style.backgroundColor ='yellow';
        this.cur_color = 'yellow'
    } else if (this.cur_color === 'yellow') {
        color_el.style.backgroundColor = 'green';
        this.cur_color = 'green'
    }
    xhtp.open('POST', '/set_color', true);
    xhtp.setRequestHeader('Content-Type', 'application/json; charset=utf-8');
    xhtp.send(JSON.stringify({'cur_color': this.cur_color}));
}

function get_cur_color() {
    var xhtp;
    xhtp = new XMLHttpRequest();
    xhtp.open('GET', '/set_color', true);
    xhtp.setRequestHeader('Content-Type', 'application/json; charset=utf-8');
    xhtp.onload = function () {
        if (xhtp.status === 200) {
            var resp = JSON.parse(xhtp.responseText);
            document.getElementById('set_color').style.backgroundColor = resp;
        } else if (xhtp.status !== 200) {
            console.log('Request failed.  Returned status of ' + xhtp.status);
        }
    };
    xhtp.send();
}


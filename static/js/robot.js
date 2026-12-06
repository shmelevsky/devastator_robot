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

function bindJoystick(joystickId, stickId, directions, onRelease, onCenter, onMove) {
    var joystick = document.getElementById(joystickId);
    var stick = document.getElementById(stickId);
    if (!joystick || !stick) return;
    var activeDirection = null;
    var moved = false;
    var pressed = false;
    var radius = 0;
    var lastMoveAt = 0;

    function resetStick() {
        if (!pressed) return;
        pressed = false;
        stick.style.transform = 'translate(-50%, -50%)';
        stick.classList.remove('active');
        activeDirection = null;
        if (moved) onRelease();
        else if (onCenter) onCenter();
        moved = false;
    }

    stick.addEventListener('pointerdown', function(event) {
        event.preventDefault();
        pressed = true;
        moved = false;
        activeDirection = null;
        stick.setPointerCapture(event.pointerId);
        stick.classList.add('active');
        radius = joystick.clientWidth * 0.30;
        requestLandscapeFullscreen();
    });
    stick.addEventListener('pointermove', function(event) {
        if (!stick.hasPointerCapture(event.pointerId)) return;
        event.preventDefault();
        var rect = joystick.getBoundingClientRect();
        var dx = event.clientX - (rect.left + rect.width / 2);
        var dy = event.clientY - (rect.top + rect.height / 2);
        var distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > 8) moved = true;
        var scale = distance > radius ? radius / distance : 1;
        var limitedX = dx * scale;
        var limitedY = dy * scale;
        stick.style.transform = 'translate(calc(-50% + ' + limitedX + 'px), calc(-50% + ' + limitedY + 'px))';
        if (distance < 12) return;
        if (onMove) {
            var now = Date.now();
            if (now - lastMoveAt >= 40) {
                lastMoveAt = now;
                onMove(limitedX / radius, -limitedY / radius);
            }
            return;
        }
        var direction = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? directions.left : directions.right) : (dy < 0 ? directions.up : directions.down);
        if (direction !== activeDirection) {
            activeDirection = direction;
            request(direction);
        }
    });
    stick.addEventListener('pointerup', resetStick);
    stick.addEventListener('pointercancel', resetStick);
    stick.addEventListener('lostpointercapture', resetStick);
}

function driveJoystick(x, y) {
    var xhr = new XMLHttpRequest();
    xhr.open('POST', '/drive', true);
    xhr.setRequestHeader('Content-Type', 'application/json; charset=utf-8');
    xhr.send(JSON.stringify({x: x, y: y}));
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
    bindJoystick('drive-joystick', 'drive-stick', {
        up: '/forward', down: '/backward', left: '/left', right: '/right'
    }, stop, null, driveJoystick);
    bindJoystick('camera-joystick', 'camera-stick', {
        up: '/servo_u', down: '/servo_d', left: '/servo_l', right: '/servo_r'
    }, servo_s, servo_m);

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


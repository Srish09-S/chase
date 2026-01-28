let canvas = document.querySelector("canvas")
let pen = canvas.getContext("2d")
let cell = 50
let cellQ = [[0, 0]]
let gameOver = false
let direction = 'right'
let randomC = generateRandomCell()
let count = 0
let paused = false
let speed = 120
let id = startLoop(speed)
let highScore = Number(localStorage.getItem('highScore')) || 0

function startLoop(interval) {
    return setInterval(() => {
        draw()
        update()
    }, interval)
}

document.addEventListener("keydown", function (e) {
    if (e.key == 'ArrowDown' && direction !== 'up') {
        direction = 'down'
    } else if (e.key == 'ArrowUp' && direction !== 'down') {
        direction = 'up'
    } else if (e.key == 'ArrowLeft' && direction !== 'right') {
        direction = 'left'
    } else if (e.key == 'ArrowRight' && direction !== 'left') {
        direction = 'right'
    } else if (e.key === ' ') {
        paused = !paused
    } else if (e.key === 'r' || e.key === 'R') {
        resetGame()
    }
})

function resetGame() {
    cellQ = [[0, 0]]
    gameOver = false
    direction = 'right'
    randomC = generateRandomCell()
    count = 0
    paused = false
    speed = 120
    clearInterval(id)
    id = startLoop(speed)
}

function draw() {
    if (gameOver == true) {
        clearInterval(id)
        showGameOver()
        return
    }

    pen.clearRect(0, 0, canvas.width, canvas.height)

    pen.fillStyle = "rgba(0,0,0,0.2)"
    pen.fillRect(0, 0, canvas.width, canvas.height)

    pen.fillStyle = '#ffe66d'
    pen.font = 'bold 40px "Segoe UI", system-ui, sans-serif'
    pen.textAlign = 'center'
    pen.fillText("CHASE THE MOON", canvas.width / 2, 60)

    pen.textAlign = 'left'

    for (let i of cellQ) {
        let centerX = i[0] + cell / 2
        let centerY = i[1] + cell / 2
        let radius = cell * 0.45   

        let grad = pen.createLinearGradient(
            centerX - radius, centerY,
            centerX + radius, centerY
        )
        grad.addColorStop(0, "#4db3e2")
        grad.addColorStop(1, "#43f561")

        pen.beginPath()
        pen.arc(centerX, centerY, radius, 0, 2 * Math.PI)
        pen.fillStyle = grad
        pen.shadowColor = "rgba(0,0,0,0.5)"
        pen.shadowBlur = 8
        pen.fill()
        pen.shadowBlur = 0
    }

    let foodCenterX = randomC[0] + cell / 2
    let foodCenterY = randomC[1] + cell / 2
    let foodRadius = cell * 0.35

    let foodGrad = pen.createLinearGradient(
        foodCenterX - foodRadius, foodCenterY,
        foodCenterX + foodRadius, foodCenterY
    )
    foodGrad.addColorStop(0, "#82e4f5")
    foodGrad.addColorStop(1, "#b5d9fc")

    pen.beginPath()
    pen.arc(foodCenterX, foodCenterY, foodRadius, 0, 2 * Math.PI)
    pen.fillStyle = foodGrad
    pen.fill()

    pen.fillStyle = "#ffffff"
    pen.font = 'bold 24px "Segoe UI", system-ui, sans-serif'
    pen.fillText(`Score: ${count}`, 40, 110)
    pen.fillStyle = "#ffe66d"
    pen.fillText(`High: ${highScore}`, 40, 145)

    if (paused) {
        pen.fillStyle = 'rgba(0, 0, 0, 0.6)'
        pen.fillRect(0, 0, canvas.width, canvas.height)

        pen.fillStyle = '#ffe66d'
        pen.font = 'bold 52px "Segoe UI", system-ui, sans-serif'
        pen.textAlign = 'center'
        pen.fillText("PAUSED", canvas.width / 2, canvas.height / 2 - 10)

        pen.fillStyle = '#ffffff'
        pen.font = '22px "Segoe UI", system-ui, sans-serif'
        pen.fillText("Press SPACE to resume", canvas.width / 2, canvas.height / 2 + 30)
        pen.textAlign = 'left'
    }
}

function update() {
    if (gameOver || paused) return

    let x = cellQ[cellQ.length - 1][0]
    let y = cellQ[cellQ.length - 1][1]
    let newX
    let newY

    if (direction == 'right') {
        newX = x + cell
        newY = y
        if (newX >= canvas.width) {
            gameOver = true
        }
    }
    else if (direction == 'left') {
        newX = x - cell
        newY = y
        if (newX < 0) {
            gameOver = true
        }
    }
    else if (direction == 'down') {
        newX = x
        newY = y + cell
        if (newY >= canvas.height) {
            gameOver = true
        }
    }
    else { 
        newX = x
        newY = y - cell
        if (newY < 0) {
            gameOver = true
        }
    }

    if (checkmate(newX, newY)) {
        gameOver = true
    }

    if (gameOver) {
        updateHighScore()
        return
    }
   
    if (newX == randomC[0] && newY == randomC[1]) {
        randomC = generateRandomCell()
        count = count + 10
    } else {
        
        cellQ.shift()
    }

    cellQ.push([newX, newY])
}

function generateRandomCell() {
    return [
        Math.floor(Math.random() * (canvas.width / cell)) * cell,
        Math.floor(Math.random() * (canvas.height / cell)) * cell
    ]
}

function updateHighScore() {
    if (count > highScore) {
        highScore = count
        localStorage.setItem('highScore', highScore)
    }
}

function showGameOver() {
    pen.fillStyle = 'rgba(0, 0, 0, 0.7)'
    pen.fillRect(0, 0, canvas.width, canvas.height)

    pen.fillStyle = '#ff6b6b'
    pen.font = 'bold 70px "Segoe UI", system-ui, sans-serif'
    pen.textAlign = 'center'
    pen.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 20)

    pen.fillStyle = '#ffffff'
    pen.font = '24px "Segoe UI", system-ui, sans-serif'
    pen.fillText("Final Score: " + count, canvas.width / 2, canvas.height / 2 + 25)

    pen.fillStyle = '#ffe66d'
    pen.font = '22px "Segoe UI", system-ui, sans-serif'
    pen.fillText("Press R to Restart", canvas.width / 2, canvas.height / 2 + 65)

    pen.textAlign = 'left'
}

function checkmate(newX, newY) {
    for (let i of cellQ) {
        if (i[0] == newX && i[1] == newY) {
            return true
        }
    }
    return false
}

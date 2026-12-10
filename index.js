const express = require('express')
const app = express()
const cors = require('cors')
const bodyParser = require('body-parser')

require('dotenv').config()

app.use(cors())
app.use(express.static('public'))
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
})

app.use(bodyParser.urlencoded({ extended: false }))

const users = []
const exercises = []
let counter = 0

app.post('/api/users', (req, res) => {
  const { username } = req.body
  if (!username) return res.json({ error: 'username is required' })

  const user = {
    username,
    _id: `${counter}`,
  }

  counter += 1

  users.push(user)
  res.json(user)
})

app.get('/api/users', (req, res) => {
  res.json(users)
})

app.post('/api/users/:_id/exercises', (req, res) => {
  const { _id } = req.params
  const { description, duration, date } = req.body

  if (!description || !duration) {
    return res.json({ error: 'description and duration are required' })
  }

  const user = users.find((u) => u._id === _id)
  if (!user) return res.json({ error: 'user not found' })

  const exerciseDate = date ? new Date(date) : new Date()
  if (isNaN(exerciseDate.getTime())) {
    return res.json({ error: 'invalid date' })
  }

  const exercise = {
    username: user.username,
    description,
    duration: parseInt(duration),
    date: exerciseDate.toDateString(),
    _id: user._id,
  }
  exercises.push(exercise)

  res.json({
    ...user,
    description,
    duration: parseInt(duration),
    date: exerciseDate.toDateString(),
  })
})

app.get('/api/users/:_id/logs', (req, res) => {
  const { _id } = req.params
  const { from, to, limit } = req.query

  const user = users.find((u) => u._id === _id)
  if (!user) return res.json({ error: 'user not found' })

  let userExercises = exercises.filter((e) => e._id === _id)

  if (from) {
    const fromDate = new Date(from)
    if (!isNaN(fromDate.getTime())) {
      userExercises = userExercises.filter((e) => new Date(e.date) >= fromDate)
    }
  }
  if (to) {
    const toDate = new Date(to)
    if (!isNaN(toDate.getTime())) {
      userExercises = userExercises.filter((e) => new Date(e.date) <= toDate)
    }
  }

  if (limit) {
    const limitNum = parseInt(limit)
    if (!isNaN(limitNum)) {
      userExercises = userExercises.slice(0, limitNum)
    }
  }

  res.json({
    username: user.username,
    _id: user._id,
    count: userExercises.length,
    log: userExercises.map((e) => ({
      description: e.description,
      duration: e.duration,
      date: e.date,
    })),
  })
})

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})

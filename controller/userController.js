const serverless = require('serverless-http');
const bodyParser = require('body-parser');
const express = require('express')
const app = express()
const AWS = require('aws-sdk');
const USERS_TABLE = process.env.USERS_TABLE;
	
const IS_OFFLINE = process.env.IS_OFFLINE;
let dynamoDb;
if (IS_OFFLINE === 'true') {
  dynamoDb = new AWS.DynamoDB.DocumentClient({
    region: 'localhost',
    endpoint: 'http://localhost:8000'
  })
  console.log(dynamoDb);
} else {
  dynamoDb = new AWS.DynamoDB.DocumentClient();
};

app.use(bodyParser.json({ strict: false }));


const getUser =  (req, res) => {
  const params = {
    TableName: USERS_TABLE,
    Key: {
      userId: req.params.userId.toLowerCase(),
    },
  }
  dynamoDb.get(params, (error, result) => {
    if (error) {
      console.log(error);
      res.status(400).json({ error: 'Could not get user' });
    }
    if (result.Item) {
      const {userId, role, name} = result.Item;
      res.json({ userId, role, name });
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });
}


const createUser = (req, res) => {
  const { userId, role, name } = req.body;
  if (typeof userId !== 'string') {
    res.status(400).json({ error: '"userId" must be a string' });
    return
  } else if (typeof name !== 'string') {
    res.status(400).json({ error: '"name" must be a string' });
    return
  } else if (typeof role !== 'string') {
    res.status(400).json({ error: '"role" must be a string' });
    return
  }
  const params = {
    TableName: USERS_TABLE,
    Item: {
      userId: userId.toLowerCase(),
      role: role,
      name: name,
    },
  };
  dynamoDb.put(params, (error) => {
    if (error) {
      console.log(error);
      res.status(400).json({ error: 'Could not create user' });
      return
    }
    res.json({ userId, role, name });
  });
}

module.exports ={
  getUser,
  createUser
}
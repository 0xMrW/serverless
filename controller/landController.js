const serverless = require('serverless-http');
const bodyParser = require('body-parser');
const express = require('express')
const app = express()
const AWS = require('aws-sdk');
const LANDS_TABLE = process.env.LANDS_TABLE;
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

const getLands =  (req, res) => {
  const query = {
    TableName: LANDS_TABLE,
    Key: {
      userId: req.params.userId,
    },
  }
  dynamoDb.query(query, (error, result) => {
    if (error) {
      console.log(error);
      res.status(400).json({ error: 'Could not get user' });
    }
    if (result) {
      res.json(result);
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });
}


const createSpecLand = (req, res) => {
  const { landId, area, price, name, count, tilePath } = req.body;
  if (price < 0 ) {
    res.status(400).json({ error: '"Price" should be above 0' });
    return
  }
  const params = {
    TableName: LANDS_TABLE,
    Item: {
      landId: landId,
      area: area,
      price: price,
      name: name,
      count: count,
      tilePath: tilePath
    },
  };
  console.log(params)
  dynamoDb.put(params, (error) => {
    if (error) {
      console.log(error);
      res.status(400).json({ error: 'Could not create user' });
      return
    }
    res.json({ landId, area, price, name, count, tilePath });
  });
}

module.exports ={
  getLands,
  createSpecLand
}
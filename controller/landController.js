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

const getLands = (req, res) => {
  const query = {
    TableName: LANDS_TABLE,
    KeyConditionExpression: "#minLng = BETWEEN :lng_min AND :lng_max AND #maxLng = BETWEEN :lng_min AND :lng_max AND #minLat = BETWEEN :lat_min AND :lat_max AND #maxLat = BETWEEN :lat_min AND :lat_max",
    ExpressionAttributeNames: {
      "#minLng": "minLng",
      "#maxLng": "maxLng",
      "#minLat": "minLat",
      "#maxLat": "maxLat",
    },
    ExpressionAttributeValues: {
      ":lng_min": req.params.lngMin,
      ":lng_max": req.params.lngMax,
      ":lat_min": req.params.latMin,
      ":lat_max": req.params.latMax,
    }
  };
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
  if (price < 0) {
    res.status(400).json({ error: '"Price" should be above 0' });
    return
  }
  const params = {
    TableName: LANDS_TABLE,
    Item: {
      landId: landId,
      minLng: area.minLng,
      maxLng: area.maxLng,
      minLat: area.minLat,
      maxLat: area.maxLat,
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


const getPrice = (req, res) => {
  const landPath = req.body.land[0];
  let price = 0;
  let count = 0;
  let resultA
  let resultB
  let resultC
  let resultD
  // if(landPath?.length>0){
  //   for (let i = 0; i<landPath.length; i++){

  //   }
  // }
  let query;
  query = {
    TableName: LANDS_TABLE,
    KeyConditionExpression: "#minLng = BETWEEN :lng_min AND :lng_max AND #maxLng = BETWEEN :lng_min AND :lng_max AND #minLat = BETWEEN :lat_min AND :lat_max AND #maxLat = BETWEEN :lat_min AND :lat_max",
    ExpressionAttributeNames: {
      "#minLng": "minLng",
      "#maxLng": "maxLng",
      "#minLat": "minLat",
      "#maxLat": "maxLat",
    },
    ExpressionAttributeValues: {
      ":lng_min": req.body.filter.lngMin,
      ":lng_max": req.body.filter.lngMax,
      ":lat_min": req.body.filter.latMin,
      ":lat_max": req.body.filter.latMax,
    }
  };

  dynamoDb.query(query, (error, result) => {
    if (error) {
      console.log(error);
      res.status(400).json({ error: 'Could not get land A' });
    }
    if (result) {
      resultA = result
      res.status(200).json({ result: resultA });
    } else {
      resultA = "no item"
      res.status(200).json({ result: resultA });
    }
  });



  // query = {
  //   TableName: LANDS_TABLE,
  //   FilterExpression: "contains (#tilePath, :path )",
  //   ExpressionAttributeNames: {
  //     "#tilePath": "tilePath",
  //   },
  //   ExpressionAttributeValues: {
  //     ":path": landPath[0],
  //   }
  // };

  // dynamoDb.scan(query, (error, result) => {
  //   if (error) {
  //     console.log(error);
  //     res.status(400).json({ error: 'Could not get user' });
  //   }
  //   if (result) {
  //     res.json({result:result, param:landPath[0]});
  //   } else {
  //     res.status(404).json({ error: "User not found" });
  //   }
  // });

}

module.exports = {
  getLands,
  createSpecLand,
  getPrice
}
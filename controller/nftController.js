const serverless = require('serverless-http');
const bodyParser = require('body-parser');
const express = require('express')
const app = express()
const AWS = require('aws-sdk');
const NFTS_TABLE = process.env.NFTS_TABLE;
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

const getNFT = (req, res) => {
  let params
  //get One
  if (req.params.tokenId)
    params = {
      TableName: NFTS_TABLE,
      Key: {
        tokenId: req.params.tokenId,
      },
    }
  //get Area
  else if (req.params.lngMin) {
    params = {
      TableName: NFTS_TABLE,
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
    }
  }
  //get All
  else{
    params = {
      TableName: NFTS_TABLE
    }
  }
  dynamoDb.get(params, (error, result) => {
    if (error) {
      console.log(error);
      res.status(400).json({ error: 'Could not get nft' });
    }
    if (result.Item) {
      const { tokenId, role, name } = result.Item;
      res.json({ tokenId, role, name });
    } else {
      res.status(404).json({ error: "NFT not found" });
    }
  });
}


const createNFT = (req, res) => {
  const { tokenId, tokenUri, price, tilePath, count, image, owner, area } = req.body;
  if (price < 0) {
    res.status(400).json({ error: '"Price" should be above 0' });
    return
  }
  const params = {
    TableName: NFTS_TABLE,
    Item: {
      tokenId: tokenId,
      tokenUri: tokenUri,
      price: price,
      tilePath: tilePath,
      count: count,
      image: image,
      owner: owner,
      minLng: area.minLng,
      maxLng: area.maxLng,
      minLat: area.minLat,
      maxLat: area.maxLat,
    },
  };
  console.log(params)
  dynamoDb.put(params, (error) => {
    if (error) {
      console.log(error);
      res.status(400).json({ error: 'Could not create nft' });
      return
    }
    res.json({ tokenId, tokenUri, price, tilePath, count, image, owner, area });
  });
}

module.exports = {
  getNFT,
  createNFT
}
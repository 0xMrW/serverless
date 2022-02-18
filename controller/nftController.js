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
  //get One
  const params = {
      TableName: NFTS_TABLE,
      Key: {
        tokenId: req.params.tokenId,
      },
    }
    dynamoDb.get(params, (error, result) => {
      if (error) {
        console.log(error);
        res.status(400).json({ error: 'Could not get nft', reason: error });
      }
      if (result.Item) {
        const { tokenId, tokenUri, price, tilePath, count, image, owner, area } = result.Item;
        res.json({ tokenId, tokenUri, price, tilePath, count, image, owner, area });
      } else {
        res.status(404).json({ error: "NFT not found" });
      }
    });
}


const getFilteredNFT = (req, res) => {
  //get Filtered.
  // const params = {
  //   TableName: NFTS_TABLE,
  //   ProjectionExpression: "#minLng, tokenId",
  //   FilterExpression: "#minLng = BETWEEN :lng_min AND :lng_max",
  //   ExpressionAttributeNames: {
  //     "#minLng": "minLng",
  //     "#maxLng": "maxLng",
  //     "#minLat": "minLat",
  //     "#maxLat": "maxLat",
  //   },
  //   ExpressionAttributeValues: {
  //     ":lng_min": parseFloat(req.body.lngMin),
  //     ":lng_max": parseFloat(req.body.lngMax),
  //     ":lat_min": parseFloat(req.body.latMin),
  //     ":lat_max": parseFloat(req.body.latMax),
  //   }
  // }
  const params = {
    TableName: NFTS_TABLE,
    FilterExpression: "#in between :minlng and :maxlng and #an between :minlng and :maxlng and #ia between :lat_min and :lat_max and #aa between :lat_min and :lat_max",
    ExpressionAttributeNames: {
        "#in": "minLng",
        "#an": "maxLng",
        "#ia": "minLat",
        "#aa": "maxLat",
    },
    ExpressionAttributeValues: {
      ":lng_min": req.body.lngMin,
      ":lng_max": req.body.lngMax,
      ":lat_min": req.body.latMin,
      ":lat_max": req.body.latMax,
    }
  }
  dynamoDb.scan(params, (error, result) => {
    if (error) {
      console.log(error);
      res.status(400).json({ error: 'Could not get nft', reason: error });
    }
    if (result.Items) {
      // const { tokenId, tokenUri, price, tilePath, count, image, owner, area } = result.Items;
      res.json({result:result.Items});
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
      tokenId: parseInt(tokenId),
      tokenUri: tokenUri,
      price: price,
      tilePath: tilePath,
      count: count,
      image: image,
      owner: owner,
      minLng: parseFloat(area.minLng),
      maxLng: parseFloat(area.maxLng),
      minLat: parseFloat(area.minLat),
      maxLat: parseFloat(area.maxLat),
    },
  };
  console.log(params)
  dynamoDb.put(params, (error) => {
    if (error) {
      console.log(error);
      res.status(400).json({ error: 'Could not create nft', reason:error });
      return
    }
    res.json({ tokenId, tokenUri, price, tilePath, count, image, owner, area });
  });
}

module.exports = {
  getNFT,
  getFilteredNFT,
  createNFT
}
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
  const params = {
    TableName: LANDS_TABLE,
    FilterExpression: "#mnLng between :minlng and :maxlng and #mxLng between :minlng and :maxlng and #mnLat between :minlat and :maxlat",
    ExpressionAttributeNames: {
      "#mnLng": "minLng",
      "#mxLng": "maxLng",
      "#mnLat": "minLat",
    },
    ExpressionAttributeValues: {
      ":minlng": req.body.lngMin,
      ":maxlng": req.body.lngMax,
      ":minlat": req.body.latMin,
      ":maxlat": req.body.latMax,
    }
  }
  // res.status(200).json({ error: 'Could not get nft', reason: params });
  dynamoDb.scan(params, (error, result) => {
    if (error) {
      console.log(error);
      res.status(400).json({ error: 'Could not get nft', reason: error });
    }
    if (result.Items) {
      // const { tokenId, tokenUri, price, tilePath, count, image, owner, area } = result.Items;
      res.json({ result: result.Items });
    } else {
      res.status(404).json({ error: "NFT not found" });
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
  let specLands;
  const params = {
    TableName: LANDS_TABLE,
    FilterExpression: "#mnLng between :minlng and :maxlng and #mxLng between :minlng and :maxlng and #mnLat between :minlat and :maxlat",
    ExpressionAttributeNames: {
      "#mnLng": "minLng",
      "#mxLng": "maxLng",
      "#mnLat": "minLat",
    },
    ExpressionAttributeValues: {
      ":minlng": req.body.filter.lngMin,
      ":maxlng": req.body.filter.lngMax,
      ":minlat": req.body.filter.latMin,
      ":maxlat": req.body.filter.latMax,
    }
  }
  dynamoDb.scan(params, (error, result) => {
    if (error) {
      console.log(error);
      res.status(400).json({ error: 'Could not get price', reason: error });
    }
    if (result.Items) {
      specLands = result.Items
      if (specLands.length > 0) {
        let count = 0;
        let price = 0
        const landPath = req.body.land
        for (let i = 0; i < landPath.length; i++) {
          const tile = JSON.stringify(landPath[i])
          for(let j = 0; j< specLands.length; j++){
            const land = JSON.stringify(specLands[j].tilePath)
            if (land.indexOf(tile) !== -1) {
              console.log('element present');
              price += parseFloat(specLands[j].price)
              count ++
            }
          }
        }
        res.status(200).json({ count: count, price: price });
      }
    }
    else{
      res.status(500).json({ error: 'Could not get price'});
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
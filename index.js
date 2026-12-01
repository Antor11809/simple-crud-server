import express from 'express'
import { MongoClient, ObjectId } from 'mongodb';
import cors from "cors"
import 'dotenv/config';

import dns from 'node:dns';
dns.setServers(['8.8.8.8']);

const client = new MongoClient(`mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.unf5d0j.mongodb.net/`);
export async function connectToMongoDB() {
  try {
    // await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

const connectedClient =await connectToMongoDB();
const db = connectedClient.db('simpleCrudDB')
const users = db.collection('users')

const app = express()
const port = process.env.PORT || 5000


app.use(cors());
app.use(express.json());

console.log("db user name",process.env.DB_USER)

app.get('/', (req, res) => {
  res.send('SIMPLE CRUD SERVER IS RUNNING');
});
app.get('/users', async(req, res) => {
 const cursor = users.find({})
 const allUsers = await cursor.toArray();
  res.send(allUsers);

});

app.get('/users/:id', async(req,res)=> {
  console.log('params in the server', req.params);
  const id = req.params.id;

  const query = {_id: new ObjectId(id)}
  const result = await users.findOne(query);
  res.send(result);
})

app.post('/users', async(req,res) =>{
  const newUser = req.body;
  console.log("NewUser is ", newUser)

  const result = await users.insertOne(newUser);
res.send(result)

} )



app.patch('/users/:id', async(req,res) => {
  const id = req.params.id;
  const updatedUser = req.body;

  console.log("Updating usr with id:", id, updatedUser)

  const filter = {
    _id: new ObjectId(id)
  }
  const options = {upsert: true};
  const updateDoc = {
    $set: {
      name: updatedUser.name,
      email: updatedUser.email
    }
  }
const result = await users.updateOne(filter, updateDoc, options);
res.send(result);
})

app.delete("/users/:id", async(req, res)=> {
  const id = req.params.id;
  const query = {_id: new ObjectId(id)}
  const result = await users.deleteOne(query);
  res.send(result);
})


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
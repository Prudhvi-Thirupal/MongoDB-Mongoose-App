const mongoose = require("mongoose");
const dns = require("dns");

const connectDB = async () => {
    const uri = process.env.MONGO_URI || process.env.Mongo_URI;

    if (!uri) {
        console.error("MongoDB connection string missing. Set MONGO_URI in .env.");
        process.exit(1);
    }

    if (uri.startsWith("mongodb+srv://")) {
        const localResolvers = dns.getServers();
        if (localResolvers.some((server) => server.startsWith("127."))) {
            dns.setServers(["8.8.8.8", "8.8.4.4"]);
            console.log("Using public DNS resolvers for MongoDB SRV lookup.");
        }
    }

    try {
        await mongoose.connect(uri);
        console.log("MongoDB Connected Successfully");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        if (error.code === "ECONNREFUSED" && uri.startsWith("mongodb+srv://")) {
            console.error("SRV lookup was refused. Verify your local DNS resolver or configure a public DNS server.");
        }
        process.exit(1);
    }
};

module.exports = connectDB;
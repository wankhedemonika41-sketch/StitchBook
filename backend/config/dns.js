
import dns from "node:dns";

const configureDNS = () => {
  dns.setServers(["1.1.1.1", "8.8.8.8"]);

  console.log("DNS configured: Cloudflare and Google");
};

export default configureDNS;

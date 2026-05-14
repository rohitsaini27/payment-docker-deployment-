const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {

  const payment = await prisma.payment.create({
    data: {
      amount: 500,
      status: "PENDING"
    }
  });

  console.log("Payment Created:");
  console.log(payment);
}

main()
  .catch((err) => {
    console.error(err);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
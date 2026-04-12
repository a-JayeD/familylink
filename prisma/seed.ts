import bcrypt from "bcryptjs";
import { PrismaClient, Visibility } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash("password123", 10);

  const alice = await prisma.user.upsert({
    where: { username: "alice" },
    update: {},
    create: { username: "alice", passwordHash: hash }
  });

  const bob = await prisma.user.upsert({
    where: { username: "bob" },
    update: {},
    create: { username: "bob", passwordHash: hash }
  });

  const [aliceSelf, aliceSpouse, aliceChild, bobSelf] = await Promise.all([
    prisma.person.create({
      data: {
        createdById: alice.id,
        fullName: "Alice Carter",
        city: "Austin",
        country: "USA",
        visibility: Visibility.public,
        birthYear: 1989
      }
    }),
    prisma.person.create({
      data: {
        createdById: alice.id,
        fullName: "Mark Carter",
        city: "Austin",
        country: "USA",
        visibility: Visibility.family,
        birthYear: 1987
      }
    }),
    prisma.person.create({
      data: {
        createdById: alice.id,
        fullName: "Liam Carter",
        city: "Austin",
        country: "USA",
        visibility: Visibility.private,
        birthYear: 2015
      }
    }),
    prisma.person.create({
      data: {
        createdById: bob.id,
        fullName: "Alicia Carter",
        city: "Austin",
        country: "USA",
        visibility: Visibility.public,
        birthYear: 1990
      }
    })
  ]);

  await prisma.relationship.createMany({
    data: [
      { person1Id: aliceSelf.id, person2Id: aliceSpouse.id, type: "spouse" },
      { person1Id: aliceSelf.id, person2Id: aliceChild.id, type: "parent_child" },
      { person1Id: aliceSpouse.id, person2Id: aliceChild.id, type: "parent_child" }
    ],
    skipDuplicates: true
  });

  await prisma.matchSuggestion.upsert({
    where: { personId_matchedPersonId: { personId: aliceSelf.id, matchedPersonId: bobSelf.id } },
    update: { confidenceScore: 0.92 },
    create: {
      personId: aliceSelf.id,
      matchedPersonId: bobSelf.id,
      confidenceScore: 0.92
    }
  });
}

main().finally(() => prisma.$disconnect());

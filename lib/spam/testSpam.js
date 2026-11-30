import { analyzeSpam } from "./analyzeSpam.js";

const testBlogs = [
  {
    name: "Normal educational article",
    title: "How JavaScript Promises Work",
    content: `
      <h1>Understanding JavaScript Promises</h1>
      <p>
        JavaScript promises help developers handle asynchronous operations.
        A promise represents a value that may become available in the future.
        Promises can be resolved or rejected depending on the operation.
      </p>
      <p>
        You can use then, catch, and finally to handle different outcomes.
        Async and await provide another way to write asynchronous code.
      </p>
    `,
  },
  {
    name: "Obvious promotional spam",
    title: "Best Casino Bonus Online",
    content: `
      <p>Get casino bonus and free spins today!</p>
      <p>Online casino, betting bonus, sports betting. Bet now!</p>
      <p>Guaranteed daily profit and double your money.</p>
      <a href="https://bit.ly/example">Click here</a>
      <a href="https://tinyurl.com/example">Join now</a>
    `,
  },
  {
    name: "Repeated keyword spam",
    title: "Cheap Accounts",
    content: `
      ${"Buy cheap accounts and verified accounts for sale. ".repeat(30)}
    `,
  },
];

for (const blog of testBlogs) {
  const result = analyzeSpam({
    title: blog.title,
    content: blog.content,
    categories: [],
    existingBlogs: [],
  });

  console.log("\n----------------------------");
  console.log(blog.name);
  console.log("Score:", result.score);
  console.log("Status:", result.status);
  console.log("Reasons:", result.reasons);
  console.log("Statistics:", result.statistics);
}
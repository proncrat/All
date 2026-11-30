/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export async function seed(knex) {
  // Deletes ALL existing entries
  await knex('profiledata').del()
  await knex('profiledata').insert([
    {
      id: 1,
      level: 9999,
      link_id: '8ZVcqNO87geQy0fdJ9pLxdOmPvVrbt1j',
      name: 'GOD',
      describe: 'UH that litty fresh yo',
      pfp: '/images/janedoe2.jpg',
      description:
        'I love beanvid so much i love beanvid love beanvid yes yes finish beanvid',
      peer_id: 'a86e7ef6-1818-49d4-9377-2c0c07902c09',
      banner: '/images/banner.jpg',
      bg: '/images/background.jpg',
      links:
        '[{"name":"Instagram","link":"instagram.com/jullian.bublitz/"},{"name":"Github","link":"github.com/proncrat"}]',
    },
    {
      id: 2,
      level: 0,
      link_id: '7t5tsLklaSRZP9wjfUXsZCZjmiFOOeHD',
      name: 'Jean',
      describe: 'Jeans',
      pfp: 'https://dk2dv4ezy246u.cloudfront.net/widgets/sSoFDYe3ZbPQ_large.jpg',
      description: 'This is a description2',
      peer_id: '447ebcf1-3e0f-4738-9b64-c1804a2d21c1',
      bg: '/images/lock.png',
    },
    {
      id: 3,
      level: 25,
      link_id: null,
      name: 'Goth',
      describe: 'Black dress ahhh',
      pfp: 'https://i.pinimg.com/736x/fd/c9/5e/fdc95e24e075e75d99aea0f188152454.jpg',
      bg: '/images/heres-a-2k-jane-doe-wallpaper-for-you-guys-v0-l0cux9p736md1.webp',
      //description: 'This is a description3',
      peer_id: '386c2df7-1959-4b56-bba7-956fcd1b2986',
    },
  ])

  // Rows above use explicit ids, so on Postgres move the id sequence past them;
  // otherwise the next default id (a re-run or a signup) collides on profiledata_pkey.
  if (knex.client.config.client === 'postgresql') {
    await knex.raw(
      "SELECT setval(pg_get_serial_sequence('profiledata', 'id'), (SELECT MAX(id) FROM profiledata))",
    )
  }
}

Wallet
======

Backend for a wallet: NestJS + Prisma + GraphQL + Docker.


## Getting started

```bash
make up     # docker compose up (database + 2 app replicas behind nginx)
make down   # stop and remove containers and volumes
```


## Endpoints

Replica 1 - http://localhost:3000/graphql

Replica 2 - http://localhost:3001/graphql


## Query

Query example:

```
query {
    user(name: "Alice") {
        name
        accounts {
            currency
            balance
            available
            transactions {
                amount
                createdAt
            }
        }
        monthlyStats {
            month
            income
            expense
            count
        }
    }
}
```

Result for Alice:
```json

```

Result for Bob:
```json

```

Result for Charlie:
```json

```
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
{
    "data": {
        "user": {
            "name": "Alice",
            "accounts": [
                {
                    "currency": "USD",
                    "balance": 5723.68,
                    "available": 5273.01,
                    "transactions": [
                        {
                            "amount": 2500.1,
                            "createdAt": "2025-12-15T09:00:00.000Z"
                        },
                        {
                            "amount": 0.1,
                            "createdAt": "2026-01-02T10:00:00.000Z"
                        },
                        {
                            "amount": 0.2,
                            "createdAt": "2026-01-02T10:05:00.000Z"
                        },
                        {
                            "amount": -45.67,
                            "createdAt": "2026-01-06T03:00:00.000Z"
                        },
                        {
                            "amount": -1000,
                            "createdAt": "2026-01-10T12:00:00.000Z"
                        },
                        {
                            "amount": 2500.1,
                            "createdAt": "2026-01-15T09:00:00.000Z"
                        },
                        {
                            "amount": -199.99,
                            "createdAt": "2026-01-20T14:00:00.000Z"
                        },
                        {
                            "amount": 50,
                            "createdAt": "2026-01-25T11:00:00.000Z"
                        },
                        {
                            "amount": -20,
                            "createdAt": "2026-01-31T23:59:59.999Z"
                        },
                        {
                            "amount": 0.3,
                            "createdAt": "2026-02-01T00:00:00.000Z"
                        },
                        {
                            "amount": -12.34,
                            "createdAt": "2026-02-01T04:30:00.000Z"
                        },
                        {
                            "amount": 49.99,
                            "createdAt": "2026-02-03T11:00:00.000Z"
                        },
                        {
                            "amount": -33.33,
                            "createdAt": "2026-02-10T10:00:00.000Z"
                        },
                        {
                            "amount": -33.33,
                            "createdAt": "2026-02-11T10:00:00.000Z"
                        },
                        {
                            "amount": -33.33,
                            "createdAt": "2026-02-12T10:00:00.000Z"
                        },
                        {
                            "amount": 75.25,
                            "createdAt": "2026-02-15T10:00:00.000Z"
                        },
                        {
                            "amount": -1100,
                            "createdAt": "2026-02-20T12:00:00.000Z"
                        },
                        {
                            "amount": 100,
                            "createdAt": "2026-02-28T22:00:00.000Z"
                        },
                        {
                            "amount": -64.5,
                            "createdAt": "2026-03-07T10:00:00.000Z"
                        },
                        {
                            "amount": 2500.1,
                            "createdAt": "2026-03-12T09:00:00.000Z"
                        },
                        {
                            "amount": 500,
                            "createdAt": "2026-03-20T12:00:00.000Z"
                        },
                        {
                            "amount": -9.97,
                            "createdAt": "2026-12-01T08:00:00.000Z"
                        }
                    ]
                },
                {
                    "currency": "USD",
                    "balance": 501.23,
                    "available": 301.23,
                    "transactions": [
                        {
                            "amount": 1000,
                            "createdAt": "2026-01-10T12:00:00.000Z"
                        },
                        {
                            "amount": 1.23,
                            "createdAt": "2026-02-01T00:00:01.000Z"
                        },
                        {
                            "amount": -500,
                            "createdAt": "2026-03-20T12:00:00.000Z"
                        }
                    ]
                },
                {
                    "currency": "EUR",
                    "balance": 972.62,
                    "available": 972.62,
                    "transactions": [
                        {
                            "amount": 1012,
                            "createdAt": "2026-02-20T12:00:00.000Z"
                        },
                        {
                            "amount": -19.99,
                            "createdAt": "2026-02-22T10:00:00.000Z"
                        },
                        {
                            "amount": -19.99,
                            "createdAt": "2026-02-23T10:00:00.000Z"
                        },
                        {
                            "amount": -19.99,
                            "createdAt": "2026-02-24T10:00:00.000Z"
                        },
                        {
                            "amount": 19.99,
                            "createdAt": "2026-03-03T10:00:00.000Z"
                        },
                        {
                            "amount": 0.7,
                            "createdAt": "2026-03-25T10:00:00.000Z"
                        },
                        {
                            "amount": -0.1,
                            "createdAt": "2026-03-26T10:00:00.000Z"
                        }
                    ]
                },
                {
                    "currency": "GBP",
                    "balance": 0,
                    "available": 0,
                    "transactions": []
                }
            ],
            "monthlyStats": [
                {
                    "month": "2025-12",
                    "income": 2500.1,
                    "expense": 0,
                    "count": 1
                },
                {
                    "month": "2026-01",
                    "income": 2550.1,
                    "expense": 245.66,
                    "count": 4
                },
                {
                    "month": "2026-02",
                    "income": 1308.08,
                    "expense": 1276.49,
                    "count": 12
                },
                {
                    "month": "2026-03",
                    "income": 2522.23,
                    "expense": 64.6,
                    "count": 5
                },
                {
                    "month": "2026-12",
                    "income": 0,
                    "expense": 9.97,
                    "count": 1
                }
            ]
        }
    }
}
```

Result for Bob:
```json
{
    "data": {
        "user": {
            "name": "Bob",
            "accounts": [
                {
                    "currency": "USD",
                    "balance": 620.57,
                    "available": 560.57,
                    "transactions": [
                        {
                            "amount": 1800,
                            "createdAt": "2026-01-15T09:00:00.000Z"
                        },
                        {
                            "amount": -250,
                            "createdAt": "2026-01-20T10:00:00.000Z"
                        },
                        {
                            "amount": 125,
                            "createdAt": "2026-02-02T10:00:00.000Z"
                        },
                        {
                            "amount": -75.25,
                            "createdAt": "2026-02-15T10:00:00.000Z"
                        },
                        {
                            "amount": -500,
                            "createdAt": "2026-02-18T12:00:00.000Z"
                        },
                        {
                            "amount": -88.88,
                            "createdAt": "2026-03-01T07:59:59.999Z"
                        },
                        {
                            "amount": -400,
                            "createdAt": "2026-03-10T10:00:00.000Z"
                        },
                        {
                            "amount": -0.1,
                            "createdAt": "2026-03-15T10:00:00.000Z"
                        },
                        {
                            "amount": -0.1,
                            "createdAt": "2026-03-16T10:00:00.000Z"
                        },
                        {
                            "amount": -0.1,
                            "createdAt": "2026-03-17T10:00:00.000Z"
                        },
                        {
                            "amount": 10,
                            "createdAt": "2026-03-19T10:00:00.000Z"
                        },
                        {
                            "amount": 400,
                            "createdAt": "2026-04-05T10:00:00.000Z"
                        },
                        {
                            "amount": -400,
                            "createdAt": "2026-04-20T10:00:00.000Z"
                        }
                    ]
                },
                {
                    "currency": "EUR",
                    "balance": 309.4,
                    "available": 309.4,
                    "transactions": [
                        {
                            "amount": 460,
                            "createdAt": "2026-02-18T12:00:00.000Z"
                        },
                        {
                            "amount": -200,
                            "createdAt": "2026-02-19T10:00:00.000Z"
                        },
                        {
                            "amount": 50,
                            "createdAt": "2026-03-01T10:00:00.000Z"
                        },
                        {
                            "amount": -0.7,
                            "createdAt": "2026-03-25T10:00:00.000Z"
                        },
                        {
                            "amount": 0.1,
                            "createdAt": "2026-03-26T10:00:00.000Z"
                        }
                    ]
                },
                {
                    "currency": "EUR",
                    "balance": 150,
                    "available": 116.67,
                    "transactions": [
                        {
                            "amount": 200,
                            "createdAt": "2026-02-19T10:00:00.000Z"
                        },
                        {
                            "amount": -50,
                            "createdAt": "2026-03-01T10:00:00.000Z"
                        }
                    ]
                }
            ],
            "monthlyStats": [
                {
                    "month": "2026-01",
                    "income": 1800,
                    "expense": 250,
                    "count": 2
                },
                {
                    "month": "2026-02",
                    "income": 617.2,
                    "expense": 575.25,
                    "count": 4
                },
                {
                    "month": "2026-03",
                    "income": 10.1,
                    "expense": 489.62,
                    "count": 5
                },
                {
                    "month": "2026-04",
                    "income": 400,
                    "expense": 400,
                    "count": 2
                }
            ]
        }
    }
}
```

Result for Charlie:
```json
{
    "data": {
        "user": {
            "name": "Charlie",
            "accounts": [
                {
                    "currency": "USD",
                    "balance": 1047.23,
                    "available": 927.23,
                    "transactions": [
                        {
                            "amount": 1000,
                            "createdAt": "2026-01-01T01:00:00.000Z"
                        },
                        {
                            "amount": 250,
                            "createdAt": "2026-01-20T10:00:00.000Z"
                        },
                        {
                            "amount": -77.77,
                            "createdAt": "2026-01-22T10:00:00.000Z"
                        },
                        {
                            "amount": -125,
                            "createdAt": "2026-02-02T10:00:00.000Z"
                        },
                        {
                            "amount": -120,
                            "createdAt": "2026-02-06T10:00:00.000Z"
                        },
                        {
                            "amount": 120,
                            "createdAt": "2026-03-02T10:00:00.000Z"
                        }
                    ]
                },
                {
                    "currency": "GBP",
                    "balance": 0,
                    "available": 0,
                    "transactions": []
                }
            ],
            "monthlyStats": [
                {
                    "month": "2026-01",
                    "income": 250,
                    "expense": 77.77,
                    "count": 2
                },
                {
                    "month": "2026-02",
                    "income": 0,
                    "expense": 245,
                    "count": 2
                },
                {
                    "month": "2026-03",
                    "income": 120,
                    "expense": 0,
                    "count": 1
                }
            ]
        }
    }
}
```

## Mutations

### Deposit

Example:
```
mutation {
    deposit(fundsInput: { name: "Alice", currency: "USD", amount: 100 }) {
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

### Withdraw

Example:
```
mutation {
    withdraw(fundsInput: { name: "Alice", currency: "USD", amount: 100 }) {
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

### Transfer

Example:
```
mutation {
    transfer(transferInput: { nameFrom: "Alice", nameTo: "Bob", currency: "USD", amount: 100 }) {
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
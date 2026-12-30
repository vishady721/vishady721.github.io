---
---

## CPA Security
*Chosen-plaintext Attack.* 

**IND-CPA Game:** The adversary $\mathcal{A}$ sends messages $m_1, \dots, m_n$ to an encryption oracle and receives their encryptions $E(m_1), \dots, E(m_n).$ $\mathcal{A}$ can then choose two messages $m_1', m_2'$ which could be any of $m_1, \dots, m_n$ and sends to Oracle. Depending on the challenge bit $b$, the oracle encrypts either $m_1$ or $m_2$ and sends to the adversary, and $\mathcal{A}$ has to guess the bit with probability greater than chance to win the game.
*Note:* The encryption algorithm has to be non-deterministic because $\mathcal{A}$ could just choose one of $m_1, \dots, m_n$.


## CCA Security
*Chosen-ciphertext Attack.*

**IND-CCA Game:** Same as [CPA Security](#cpa-security), but the adversary also has access to a decryption oracle. However, the adversary cannot call the decryption oracle on the challenge ciphertext.



---
title: "Brakedown"
tags: ["Polynomial Commitment Schemes"]
---

# Brakedown

Let $t(x_0, \dots, x_{\ell-1})$ be the MLE the prover wishes to commit to, and provide an evaluation proof for at the point $(r_0, \dots, r_{\ell - 1})$.

### Commitment Phase IP

1. Write MLE evaluation as a tensor product:

$$
\otimes_{i = \ell_0}^{\ell - 1}(1 - r_i, r_i) \times
\left[
\begin{array}{c}\text{----- } t_0 \text{ -----} \\\text{----- } t_1 \text{ -----} \\\vdots \\\text{----- } t_n \text{ -----}\end{array}
\right] \times \otimes_{i = 0}^{\ell_0 - 1}(1 - r_i, r_i)^T
$$

Let $\vec{l} = \otimes_{i = \ell_0}^{\ell - 1}(1 - r_i, r_i)$, $T$ represent the matrix (of dimension $2^{\ell_0} \times 2^{\ell_1}$ where $\ell_0 + \ell_1 = \ell$), and $\vec{r} = \otimes_{i = 0}^{\ell_0 - 1}(1 - r_i, r_i)$.

2. $\mathcal{P} \rightarrow \mathcal{V}:$ Commitment to encoded matrix

$\mathcal{P}$ needs to bind to the matrix before seeing the challenge $(r_0, \dots, r_{\ell-1})$. In order to do this, $\mathcal{P}$ first encodes each row of $T$ using a linear code to obtain the matrix $U$:

$$
\left[
\begin{array}{c}\text{----- } t_0 \text{ -----} \\\text{----- } t_1 \text{ -----} \\\vdots \\\text{--- } t_{2^{\ell_0 - 1}} \text{ ---}\end{array}
\right] \rightarrow \left[
\begin{array}{c}\text{----------- } u_0 \text{ -----------} \\\text{----------- } u_1 \text{ -----------} \\\vdots \\\text{--------- } u_{2^{\ell_0 - 1}} \text{ ---------}\end{array}
\right]
$$

Then, $\mathcal{P}$ Merkle commits to $U$ by hashing each of the columns of $U$ to get the leaves. The root of this Merkle tree is the commitment to $t$.

### Evaluation Phase IP

1. $\mathcal{V} \rightarrow \mathcal{P}:$ challenge point $(r_0, \dots, r_{\ell - 1})$

2. $\mathcal{P} \rightarrow \mathcal{V}:$ $\vec{t'}$

The prover simply computes $\vec{l} \times T = \vec{t'}$ and sends this over to the verifier.

### Testing Phase

At this point, it is $\mathcal{V}$’s job to convince itself that a) the prover committed to a valid encoding b) that the prover sent over the correct $\vec{t'}$.

1. $\mathcal{V}:$ encodes **$\vec{t'}$** to get the codeword **$\vec{u'}$**.

2. $\mathcal{V} \rightarrow \mathcal{P}:$ selects codeword indices **$j \in \{0, \dots, n-1\}$** requesting the $j$th column of the commitment.

3. $\mathcal{P} \rightarrow \mathcal{V}:$ sends the column corresponding to the committed matrix **$U$** at each of the indices.

4. $\mathcal{V}:$ checks that **$\langle \vec{u_j}, \otimes_{i = \ell_0}^{\ell - 1}(1 - r_i, r_i)\rangle = \vec{u'}[j]$**.

For a sufficient number of checks, the verifier should be convinced that $U$ is “interleaved-close” to the code (meaning each row of the matrix is close to a codeword because their RLC is close to the codeword $\vec{u'}$). We also now know that $\vec{t'}$ is well-defined because of its relationship to $\vec{u'}$. At this point, the verifier can compute $\vec{t'} \cdot \vec{r}^T$ and check whether this is equal to the purported evaluation $t(r_0, \dots, r_{\ell - 1})$.
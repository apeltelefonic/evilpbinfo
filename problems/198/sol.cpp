#include <cstdio>
long long m[61][61];
long long C(int n,int k){if(k==0||k==n)return 1;if(m[n][k])return m[n][k];return m[n][k]=C(n-1,k-1)+C(n-1,k);}
int main(){int q;scanf("%d",&q);while(q--){int n,k;scanf("%d %d",&n,&k);printf("%lld\n",C(n,k));}}

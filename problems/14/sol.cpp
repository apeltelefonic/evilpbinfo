#include <cstdio>
int main(){ long long n; scanf("%lld",&n); long long k=0,s=0; while(s+k+1<=n){ k++; s+=k; } printf("%lld\n",k); }

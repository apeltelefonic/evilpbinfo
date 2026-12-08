#include <cstdio>
int main(){ long long n,k,p; scanf("%lld %lld %lld",&n,&k,&p); long long tot=n*k, nr=(tot+p-1)/p; printf("%lld %lld\n", nr, nr*p-tot); }

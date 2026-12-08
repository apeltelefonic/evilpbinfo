#include <cstdio>
int main(){ long long n; scanf("%lld",&n); long long c=0,s=0; for(long long d=1;d*d<=n;d++) if(n%d==0){ c++; s+=d; if(d!=n/d){ c++; s+=n/d; } } printf("%lld %lld\n",c,s); }

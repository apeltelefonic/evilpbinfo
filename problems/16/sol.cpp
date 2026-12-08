#include <cstdio>
int main(){ int n; scanf("%d",&n); long long s=0; for(int i=1;i<=n;i++){ long long x; scanf("%lld",&x); s += (i%2 ? x : -x); } printf("%lld\n",s); }

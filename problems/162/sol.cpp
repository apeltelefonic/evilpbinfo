#include <cstdio>
int main(){int q;scanf("%d",&q);while(q--){long long n;scanf("%lld",&n);long long lo=0,hi=1000000001;while(hi-lo>1){long long m=(lo+hi)/2;if(m*m<=n)lo=m;else hi=m;}printf("%lld ",lo);}puts("");}

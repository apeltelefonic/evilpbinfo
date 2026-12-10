#include <cstdio>
#include <vector>
int main(){int n;long long m;scanf("%d %lld",&n,&m);std::vector<long long>t(n);long long mn=2e9;for(auto&x:t){scanf("%lld",&x);if(x<mn)mn=x;}
long long lo=0,hi=mn*m;while(hi-lo>1){long long T=lo+(hi-lo)/2,s=0;for(auto x:t){s+=T/x;if(s>=m)break;}if(s>=m)hi=T;else lo=T;}printf("%lld\n",hi);}

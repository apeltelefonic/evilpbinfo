#include <cstdio>
#include <vector>
#include <algorithm>
int main(){long long n,m;int k;scanf("%lld %lld %d",&n,&m,&k);std::vector<long long>x(k),y(k);for(int i=0;i<k;i++)scanf("%lld %lld",&x[i],&y[i]);
std::sort(x.begin(),x.end());std::sort(y.begin(),y.end());long long R=std::unique(x.begin(),x.end())-x.begin(),C=std::unique(y.begin(),y.end())-y.begin();printf("%lld\n",(n-R)*(m-C));}

#include <cstdio>
#include <vector>
#include <algorithm>
int main(){long long D,C;int n;scanf("%lld %lld %d",&D,&C,&n);std::vector<long long>x(n);for(auto&a:x)scanf("%lld",&a);std::sort(x.begin(),x.end());x.push_back(D);
long long reach=C;int stops=0,i=0;while(reach<D){long long best=-1;while(i<(int)x.size()&&x[i]<=reach){best=x[i];i++;}if(best<0||best+C<=reach){puts("-1");return 0;}reach=best+C;stops++;}printf("%d\n",stops);}

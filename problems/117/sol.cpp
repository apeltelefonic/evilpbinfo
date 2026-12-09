#include <cstdio>
#include <vector>
#include <queue>
#include <algorithm>
static long long rd(){int c=getchar();while(c!=45&&(c<48||c>57))c=getchar();int s=1;if(c==45){s=-1;c=getchar();}long long x=0;while(c>=48&&c<=57){x=x*10+c-48;c=getchar();}return x*s;}
int main(){int n;n=(int)rd();std::vector<std::pair<long long,long long>> v(n);for(auto&p:v)(p.first=rd(),p.second=rd());std::sort(v.begin(),v.end());std::priority_queue<long long,std::vector<long long>,std::greater<long long>> h;long long s=0;for(auto&p:v){h.push(p.second);s+=p.second;if((long long)h.size()>p.first){s-=h.top();h.pop();}}printf("%lld\n",s);}

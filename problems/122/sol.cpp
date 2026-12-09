#include <cstdio>
#include <queue>
#include <vector>
static long long rd(){int c=getchar();while(c!=45&&(c<48||c>57))c=getchar();int s=1;if(c==45){s=-1;c=getchar();}long long x=0;while(c>=48&&c<=57){x=x*10+c-48;c=getchar();}return x*s;}
int main(){int n;n=(int)rd();std::priority_queue<long long,std::vector<long long>,std::greater<long long>> h;for(int i=0;i<n;i++){long long x;x=rd();h.push(x);}long long c=0;while(h.size()>1){long long a=h.top();h.pop();long long b=h.top();h.pop();c+=a+b;h.push(a+b);}printf("%lld\n",c);}

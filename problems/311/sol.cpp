#include <cstdio>
#include <vector>
#include <algorithm>
typedef long long ll;
int main(){int n,q;scanf("%d %d",&n,&q);std::vector<ll>x(n),y(n);for(int i=0;i<n;i++)scanf("%lld %lld",&x[i],&y[i]);
while(q--){ll px,py;scanf("%lld %lld",&px,&py);bool in=false,bd=false;for(int i=0;i<n;i++){int j=(i+1)%n;ll ax=x[i],ay=y[i],bx=x[j],by=y[j];
 if((bx-ax)*(py-ay)-(by-ay)*(px-ax)==0&&std::min(ax,bx)<=px&&px<=std::max(ax,bx)&&std::min(ay,by)<=py&&py<=std::max(ay,by)){bd=true;break;}
 if((ay>py)!=(by>py)){ll lhs=(bx-ax)*(py-ay),rhs=(px-ax)*(by-ay);if(by>ay?lhs>rhs:lhs<rhs)in=!in;}}
puts(bd?"FRONTIERA":in?"INTERIOR":"EXTERIOR");}}

#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*683);
if(t==1){puts("10 4 4\n3 4 7 8");return 0;}
if(t==2){puts("5 10 0\n");return 0;}
if(t==3){puts("10 3 2\n3 7");return 0;}
if(t==4){puts("10 5 1\n5");return 0;}
long long D=t<6?1000:1000000000,C=t==5?50:t==6?20000:t==7?15000:t==8?1000000:t==9?1000000000:100000000;
set<long long>s;long long p=0;while(1){p+=C/3+(long long)(r()%(C-C/3))+1;if(p>=D)break;s.insert(p);}
int extra=t==8?50000:t==10?90000:t==6?20000:0;while(extra--&&(int)s.size()<100000)s.insert(r()%(D-1)+1);
if(t==7){long long a=D/2;vector<long long>rm;for(auto x:s)if(x>a&&x<a+C+5)rm.push_back(x);for(auto x:rm)s.erase(x);}
vector<long long>x(s.begin(),s.end());shuffle(x.begin(),x.end(),r);printf("%lld %lld %d\n",D,C,(int)x.size());for(auto a:x)printf("%lld ",a);puts("");}

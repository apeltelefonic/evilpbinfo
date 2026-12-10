#include <bits/stdc++.h>
using namespace std;
typedef __int128 L;mt19937 r;string out;const L LIM=(L)1000000000000000000LL;
bool okv(L x){return x<=LIM&&x>=-LIM;}
L gen(int sz,int big){if(sz<=1){long long x=big?r()%1000000001:r()%10;out+=to_string(x)+" ";return x;}int ls=1+r()%(sz-1);L a=gen(ls,big),b=gen(sz-ls,big);
 int op=r()%3;L v[3]={a+b,a-b,a*b};if(!okv(v[op])){op=okv(v[0])?0:1;}out+="+-*"[op];out+=" ";return v[op];}
int main(int c,char**v){int t=atoi(v[1]);r.seed(t*487);
if(t==1){puts("3 4 + 2 *");return 0;}
if(t==2){puts("42");return 0;}
if(t==3){puts("1000000000 1000000000 * 1000000000 -");return 0;}
if(t==10){out="";for(int i=0;i<100000;i++){out+="1000000000 ";if(i)out+="+ ";}out.pop_back();puts(out.c_str());return 0;}
int sz=t<6?15:100000;int big=t>=8;gen(sz,big);out.pop_back();puts(out.c_str());}

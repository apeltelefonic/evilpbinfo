#include <bits/stdc++.h>
using namespace std;

set<long long> mk(mt19937&r,int n,long long L){set<long long>s;while((int)s.size()<n)s.insert((long long)(r()%(2*L+1))-L);return s;}
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*191);
if(t==1){puts("5\n1 3 5 7 9\n3\n3 4 9");return 0;}
if(t==2){puts("2\n1 2\n3\n0 1 2");return 0;}
int n=t<5?10:200000,m=n;long long L=t<5?15:t<8?300000:1000000000;
auto A=mk(r,n,L);set<long long>B;if(t==9){B=A;}else B=mk(r,m,L);
printf("%d\n",(int)A.size());for(auto x:A)printf("%lld ",x);printf("\n%d\n",(int)B.size());for(auto x:B)printf("%lld ",x);puts("");}

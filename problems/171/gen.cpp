#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*181);
if(t==1){puts("4\n1 2 2 5\n3\n2 3 5");return 0;}
for(int k=0;k<2;k++){int n=t<4?10:100000;if(t==5&&k)n=1;long long L=t<4?10:t<7?100000:1000000000;vector<long long>a(n);for(auto&x:a)x=(long long)(r()%(2*L+1))-L;sort(a.begin(),a.end());printf("%d\n",n);for(auto x:a)printf("%lld ",x);puts("");}}

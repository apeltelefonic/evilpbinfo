#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*257);
if(t==1){puts("4\n1 2 3 4\n5 6 7 8\n9 10 11 12\n13 14 15 16");return 0;}
if(t==2){puts("1\n5");return 0;}
if(t==3){puts("2\n1 2\n3 4");return 0;}
int n=t==4?3:t==5?7:t<8?999:1000;printf("%d\n",n);
for(int i=0;i<n;i++){for(int j=0;j<n;j++)printf("%lld ",t<6?(long long)i*n+j+1:t==9?1000000000LL:(long long)(r()%2000000001)-1000000000);puts("");}}

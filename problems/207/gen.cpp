#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*397);
if(t==1){puts("Iadul E Cald, 666!");return 0;}
if(t==2){puts("x");return 0;}
int n=t<4?40:100000;string al="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,!?-";string s;
for(int i=0;i<n;i++)s+=al[r()%al.size()];if(s.back()==' ')s.back()='!';if(s[0]==' ')s[0]='A';puts(s.c_str());}
